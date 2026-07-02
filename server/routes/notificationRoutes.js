const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { listNotifications, markRead } = require('../controllers/notificationController');

const router = express.Router();
router.use(authMiddleware);

router.get('/', listNotifications);
router.patch('/read', markRead);

module.exports = router;
