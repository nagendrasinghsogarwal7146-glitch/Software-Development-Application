const User = require('../models/User');
const Task = require('../models/Task');
const Category = require('../models/Category');
const AuditLog = require('../models/AuditLog');
const apiResponse = require('../helpers/apiResponse');

const listUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password -refreshToken');
    return apiResponse.success(res, 200, { data: users });
  } catch (error) {
    next(error);
  }
};

const getAdminDashboard = async (req, res, next) => {
  try {
    const [usersCount, tasksCount, categoriesCount, auditsCount] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      Category.countDocuments(),
      AuditLog.countDocuments({})
    ]);
    return apiResponse.success(res, 200, { data: { usersCount, tasksCount, categoriesCount, auditsCount } });
  } catch (error) {
    next(error);
  }
};

const getReports = async (req, res, next) => {
  try {
    const overdueTasks = await Task.countDocuments({ dueDate: { $lt: new Date() }, status: { $ne: 'completed' } });
    const completedTasks = await Task.countDocuments({ status: 'completed' });
    const pendingTasks = await Task.countDocuments({ status: 'pending' });
    return apiResponse.success(res, 200, { data: { overdueTasks, completedTasks, pendingTasks } });
  } catch (error) {
    next(error);
  }
};

module.exports = { listUsers, getAdminDashboard, getReports };
