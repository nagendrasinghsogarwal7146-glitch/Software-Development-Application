const express = require('express');
const { authMiddleware, authorizeRoles } = require('../middleware/authMiddleware');
const { listUsers, getAdminDashboard, getReports } = require('../controllers/adminController');

const router = express.Router();
router.use(authMiddleware, authorizeRoles('admin'));

router.get('/users', listUsers);
router.get('/dashboard', getAdminDashboard);
router.get('/reports', getReports);

module.exports = router;
