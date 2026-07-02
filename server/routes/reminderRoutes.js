const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { listReminders, createReminder, deleteReminder } = require('../controllers/reminderController');

const router = express.Router();
router.use(authMiddleware);

router.get('/', listReminders);
router.post('/', createReminder);
router.delete('/:id', deleteReminder);

module.exports = router;
