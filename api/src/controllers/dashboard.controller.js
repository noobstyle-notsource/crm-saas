const { prisma } = require('../lib/prisma');
const { audit } = require('../lib/audit');
const Redis = require('ioredis');

const ACTIVITY_TYPES = ['call', 'email', 'meeting'];

function isActivityType(value) {
  return typeof value === 'string' && ACTIVITY_TYPES.includes(value);
}

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', { lazyConnect: true });

const CACHE_TTL = 300; // seconds

const dashboardCacheKey = (tenantId) => `dashboard:${tenantId}`;

async function invalidateDashboardCache(tenantId) {
  try {
    await redis.del(dashboardCacheKey(tenantId));
  } catch {
    // Redis offline — skip invalidation
  }
}

const getDashboard = async (req, res) => {
  const { tenantId } = req.user;
  const cacheKey = dashboardCacheKey(tenantId);

  try {
    const cached = await redis.get(cacheKey);
    if (cached) return res.json({ fromCache: true, ...JSON.parse(cached) });
  } catch {
    // Redis offline — still serve data
  }

  const [wonAgg, totalDeals, wonCount, upcomingDeals, pipelineBreakdown] = await Promise.all([
    prisma.deal.aggregate({ where: { tenantId, stage: 'Won' }, _sum: { value: true } }),
    prisma.deal.count({ where: { tenantId } }),
    prisma.deal.count({ where: { tenantId, stage: 'Won' } }),
    prisma.deal.findMany({
      where: {
        tenantId,
        stage: { notIn: ['Won', 'Lost'] },
        expectedCloseDate: { gte: new Date(), lte: new Date(Date.now() + 7 * 86400000) },
      },
      include: { contact: { select: { name: true } } },
      orderBy: { expectedCloseDate: 'asc' },
      take: 5,
    }),
    prisma.deal.groupBy({
      by: ['stage'],
      where: { tenantId },
      _count: { stage: true },
      _sum: { value: true },
    }),
  ]);

  const data = {
    wonAmount: wonAgg._sum.value ?? 0,
    conversionRate: totalDeals > 0 ? +((wonCount / totalDeals) * 100).toFixed(1) : 0,
    totalDeals,
    wonCount,
    upcomingDeals,
    pipelineBreakdown,
  };

  try {
    await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(data));
  } catch {
    // Redis offline — no caching
  }

  res.json({ fromCache: false, ...data });
};

// GET /api/activities/:contactId
const getActivities = async (req, res) => {
  const activities = await prisma.activity.findMany({
    where: {
      contactId: req.params.contactId,
      tenantId: req.user.tenantId,
      contact: { deletedAt: null },
    },
    orderBy: { date: 'desc' },
  });
  res.json(activities);
};

// POST /api/activities
const createActivity = async (req, res) => {
  const { contactId, type, notes, date } = req.body;

  if (!isActivityType(type)) return res.status(400).json({ error: 'Invalid activity type' });

  const contact = await prisma.contact.findFirst({
    where: { id: contactId, tenantId: req.user.tenantId, deletedAt: null },
    select: { id: true },
  });
  if (!contact) return res.status(404).json({ error: 'Contact not found' });

  let parsedDate;
  if (date === undefined || date === '') parsedDate = undefined;
  else {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return res.status(400).json({ error: 'Invalid date' });
    parsedDate = d;
  }

  const activity = await prisma.activity.create({
    data: {
      tenantId: req.user.tenantId,
      contactId,
      type,
      notes,
      ...(parsedDate ? { date: parsedDate } : {}),
    },
  });

  await audit({
    tenantId: req.user.tenantId,
    userId: req.user.id,
    action: 'CREATE',
    resource: 'activity',
    resourceId: activity.id,
    after: activity,
  });
  await invalidateDashboardCache(req.user.tenantId);
  res.status(201).json(activity);
};

// GET /api/audit-logs
const getAuditLogs = async (req, res) => {
  const { resource, resourceId, page = '1' } = req.query;
  const skip = (parseInt(page) - 1) * 50;
  const where = { tenantId: req.user.tenantId };
  if (resource) where.resource = resource;
  if (resourceId) where.resourceId = resourceId;

  const logs = await prisma.auditLog.findMany({
    where,
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    skip,
    take: 50,
  });
  res.json(logs);
};

module.exports = { getDashboard, getActivities, createActivity, getAuditLogs, invalidateDashboardCache };
