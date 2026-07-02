const cron = require('node-cron');
const Reminder = require('../models/Reminder');
const Task = require('../models/Task');
const { createNotification } = require('./notificationService');

const processReminders = async () => {
  const now = new Date();
  const reminders = await Reminder.find({ remindAt: { $lte: now }, sent: false }).populate('task');
  for (const reminder of reminders) {
    await createNotification({
      user: reminder.user,
      title: `Reminder: ${reminder.task.title}`,
      message: reminder.message,
      type: 'reminder',
      metadata: { taskId: reminder.task._id }
    });
    reminder.sent = true;
    await reminder.save();
  }
};

const startReminderScheduler = () => {
  cron.schedule('* * * * *', () => {
    processReminders().catch((error) => console.error('Reminder scheduler error:', error.message));
  });
};

module.exports = { startReminderScheduler };
