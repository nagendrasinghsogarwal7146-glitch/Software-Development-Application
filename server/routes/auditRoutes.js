const express = require('express');
const { authMiddleware, authorizeRoles } = require('../middleware/authMiddleware');
const { listAudits } = require('../controllers/auditController');

const router = express.Router();
router.use(authMiddleware, authorizeRoles('admin'));
router.get('/', listAudits);

module.exports = router;
