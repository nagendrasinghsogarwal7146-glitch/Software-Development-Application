const Reminder = require('../models/Reminder');
const Task = require('../models/Task');
const apiResponse = require('../helpers/apiResponse');

const listReminders = async (req, res, next) => {
  try {
    const reminders = await Reminder.find({ user: req.user._id }).populate('task', 'title dueDate status');
    return apiResponse.success(res, 200, { data: reminders });
  } catch (error) {
    next(error);
  }
};

const createReminder = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.body.task, assignedTo: req.user._id });
    if (!task) return apiResponse.error(res, 404, 'Task not found');
    const reminder = await Reminder.create({
      task: task._id,
      user: req.user._id,
      remindAt: new Date(req.body.remindAt),
      message: req.body.message || `Reminder for task: ${task.title}`
    });
    return apiResponse.success(res, 201, { message: 'Reminder created', data: reminder });
  } catch (error) {
    next(error);
  }
};

const deleteReminder = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!reminder) return apiResponse.error(res, 404, 'Reminder not found');
    return apiResponse.success(res, 200, { message: 'Reminder deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { listReminders, createReminder, deleteReminder };
