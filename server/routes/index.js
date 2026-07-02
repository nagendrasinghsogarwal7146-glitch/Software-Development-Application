const express = require('express');
const authRoutes = require('./authRoutes');
const taskRoutes = require('./taskRoutes');
const categoryRoutes = require('./categoryRoutes');
const notificationRoutes = require('./notificationRoutes');
const passwordRoutes = require('./passwordRoutes');
const reminderRoutes = require('./reminderRoutes');
const analyticsRoutes = require('./analyticsRoutes');
const adminRoutes = require('./adminRoutes');
const auditRoutes = require('./auditRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/password', passwordRoutes);
router.use('/tasks', taskRoutes);
router.use('/categories', categoryRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reminders', reminderRoutes);
router.use('/preferences', require('./preferenceRoutes'));
router.use('/analytics', analyticsRoutes);
router.use('/dashboard', require('./dashboardRoutes'));
router.use('/admin', adminRoutes);
router.use('/audits', auditRoutes);

router.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is healthy' });
});

module.exports = router;
