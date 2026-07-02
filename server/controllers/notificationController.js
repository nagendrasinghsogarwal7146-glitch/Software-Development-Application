const Notification = require('../models/Notification');
const apiResponse = require('../helpers/apiResponse');
const { markNotificationsRead } = require('../services/notificationService');

const listNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort('-createdAt');
    return apiResponse.success(res, 200, { data: notifications });
  } catch (error) {
    next(error);
  }
};

const markRead = async (req, res, next) => {
  try {
    await markNotificationsRead(req.user._id, req.body.ids || []);
    return apiResponse.success(res, 200, { message: 'Notifications marked read' });
  } catch (error) {
    next(error);
  }
};

module.exports = { listNotifications, markRead };
