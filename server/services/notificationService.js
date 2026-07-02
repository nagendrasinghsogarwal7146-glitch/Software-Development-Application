const Notification = require('../models/Notification');

const createNotification = async ({ user, title, message, type = 'info', metadata = {} }) => {
  return Notification.create({ user, title, message, type, metadata });
};

const markNotificationsRead = async (user, ids = []) => {
  const query = { user, _id: { $in: ids } };
  return Notification.updateMany(query, { read: true });
};

module.exports = { createNotification, markNotificationsRead };
