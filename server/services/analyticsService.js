const Task = require('../models/Task');

const taskAnalytics = async (userId) => {
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());

  const [counts, overdue, weekly, monthly] = await Promise.all([
    Task.aggregate([
      { $match: { assignedTo: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Task.countDocuments({ assignedTo: userId, dueDate: { $lt: today }, status: { $ne: 'completed' } }),
    Task.aggregate([
      { $match: { assignedTo: userId, createdAt: { $gte: weekStart } } },
      { $group: { _id: { $dayOfWeek: '$createdAt' }, completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } }, pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } } } }
    ]),
    Task.aggregate([
      { $match: { assignedTo: userId, createdAt: { $gte: new Date(today.getFullYear(), today.getMonth(), 1) } } },
      { $group: { _id: { $dayOfMonth: '$createdAt' }, total: { $sum: 1 } } }
    ])
  ]);

  const summary = counts.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {});
  return { summary, overdue, weekly, monthly };
};

module.exports = { taskAnalytics };
