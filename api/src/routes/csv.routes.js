const { Router } = require('express');
const multer = require('multer');
const { authenticate, requirePermission } = require('../middleware/auth');
const { importContacts, exportContacts } = require('../controllers/csv.controller');

const upload = multer({ dest: 'uploads/' });
const router = Router();
router.use(authenticate);

router.post('/import', requirePermission('contacts:write'), upload.single('file'), importContacts);
router.get('/export',  requirePermission('contacts:read'),  exportContacts);

module.exports = router;
