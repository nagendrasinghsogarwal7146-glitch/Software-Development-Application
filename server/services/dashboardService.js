const Task = require('../models/Task');

const getDashboardSummary = async (userId) => {
  const today = new Date();

  const [stats, recentTasks, upcoming] = await Promise.all([
    Task.aggregate([
      { $match: { assignedTo: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Task.find({ assignedTo: userId }).sort({ createdAt: -1 }).limit(5),
    Task.find({ assignedTo: userId, dueDate: { $gte: today }, status: { $ne: 'completed' } }).sort({ dueDate: 1 }).limit(5)
  ]);

  return {
    stats: stats.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {}),
    recentTasks,
    upcoming
  };
};

module.exports = { getDashboardSummary };
