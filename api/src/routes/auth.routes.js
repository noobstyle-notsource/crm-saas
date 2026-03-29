const { Router } = require('express');
const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const jwt = require('jsonwebtoken');
const { prisma } = require('../lib/prisma');

const router = Router();

passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    callbackURL: '/api/auth/google/callback',
  },
  async (_accessToken, _refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0]?.value;
      if (!email) return done(new Error('No email in Google profile'));

      let user = await prisma.user.findUnique({ where: { email } });

      if (!user) {
        const tenant = await prisma.tenant.create({ data: { name: `${profile.displayName || email}'s Org` } });
        const adminRole = await prisma.role.create({
          data: { tenantId: tenant.id, name: 'Admin', permissions: ['*'] },
        });
        await prisma.role.create({
          data: {
            tenantId: tenant.id,
            name: 'Manager',
            permissions: [
              'contacts:read',
              'contacts:write',
              'contacts:delete',
              'deals:read',
              'deals:write',
              'audit:read',
            ],
          },
        });
        await prisma.role.create({
          data: {
            tenantId: tenant.id,
            name: 'Sales',
            permissions: [
              'contacts:read',
              'contacts:write',
              'deals:read',
              'deals:write',
            ],
          },
        });
        user = await prisma.user.create({
          data: {
            tenantId: tenant.id,
            email,
            name: profile.displayName || email,
            googleId: profile.id,
            roleId: adminRole.id,
          },
        });
      }

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=1` }),
  (req, res) => {
    const token = jwt.sign(
      { id: req.user.id, tenantId: req.user.tenantId, roleId: req.user.roleId },
      process.env.JWT_SECRET || 'change-me',
      { expiresIn: '7d' }
    );
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/callback?token=${token}`);
  }
);

router.get('/me', async (req, res) => {
  const token = req.headers['authorization']?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'change-me');
    const user = await prisma.user.findUnique({ where: { id: decoded.id }, include: { role: true, tenant: true } });
    res.json(user);
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// DEV ONLY — auto-creates a test user and returns a token (remove in production)
router.post('/dev-login', async (req, res) => {
  if (process.env.NODE_ENV === 'production') return res.status(404).json({ error: 'Not found' });

  const email = req.body.email || 'dev@example.com';
  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    const tenant = await prisma.tenant.create({ data: { name: 'Dev Organization' } });
    const adminRole = await prisma.role.create({ data: { tenantId: tenant.id, name: 'Admin', permissions: ['*'] } });
    await prisma.role.create({
      data: {
        tenantId: tenant.id,
        name: 'Manager',
        permissions: [
          'contacts:read',
          'contacts:write',
          'contacts:delete',
          'deals:read',
          'deals:write',
          'audit:read',
        ],
      },
    });
    await prisma.role.create({
      data: {
        tenantId: tenant.id,
        name: 'Sales',
        permissions: [
          'contacts:read',
          'contacts:write',
          'deals:read',
          'deals:write',
        ],
      },
    });
    user = await prisma.user.create({
      data: { tenantId: tenant.id, email, name: 'Dev Admin', roleId: adminRole.id },
    });
  }

  const token = jwt.sign(
    { id: user.id, tenantId: user.tenantId, roleId: user.roleId },
    process.env.JWT_SECRET || 'change-me',
    { expiresIn: '7d' }
  );

  res.json({ token, user });
});

module.exports = router;

