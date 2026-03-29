const { Router } = require('express');
const { authenticate, requirePermission } = require('../middleware/auth');
const { getDashboard, getActivities, createActivity, getAuditLogs } = require('../controllers/dashboard.controller');

const router = Router();
router.use(authenticate);

router.get('/dashboard',             requirePermission('deals:read'),     getDashboard);
router.get('/activities/:contactId', requirePermission('contacts:read'),  getActivities);
router.post('/activities',           requirePermission('contacts:write'), createActivity);
router.get('/audit-logs',            requirePermission('audit:read'),     getAuditLogs);

module.exports = router;
