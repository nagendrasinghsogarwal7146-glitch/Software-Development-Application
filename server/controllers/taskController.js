const Task = require('../models/Task');
const apiResponse = require('../helpers/apiResponse');
const { createTask, updateTask, deleteTask } = require('../services/taskService');

const listTasks = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, priority, category, search, sortBy = 'dueDate', order = 'asc', todayOnly } = req.query;
    const query = { assignedTo: req.user._id };
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;
    if (todayOnly === 'true') {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setHours(23, 59, 59, 999);
      query.dueDate = { $gte: start, $lte: end };
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    const sortOrder = order === 'desc' ? -1 : 1;
    const tasks = await Task.find(query)
      .populate('category', 'name color')
      .populate('assignedTo', 'name email')
      .sort({ [sortBy]: sortOrder })
      .skip((page - 1) * limit)
      .limit(parseInt(limit, 10));
    const total = await Task.countDocuments(query);
    return apiResponse.success(res, 200, { data: { tasks, total, page: Number(page), limit: Number(limit) } });
  } catch (error) {
    next(error);
  }
};

const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('category', 'name color')
      .populate('assignedTo', 'name email');
    if (!task) return apiResponse.error(res, 404, 'Task not found');
    if (task.assignedTo.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return apiResponse.error(res, 403, 'Not authorized');
    }
    return apiResponse.success(res, 200, { data: task });
  } catch (error) {
    next(error);
  }
};

const createTaskHandler = async (req, res, next) => {
  try {
    const taskData = { ...req.body, assignedTo: req.user._id, createdBy: req.user._id };
    const task = await createTask(taskData);
    return apiResponse.success(res, 201, { message: 'Task created', data: task });
  } catch (error) {
    next(error);
  }
};

const updateTaskHandler = async (req, res, next) => {
  try {
    const task = await updateTask(req.params.id, req.body, req.user._id, req.user.role === 'admin');
    return apiResponse.success(res, 200, { message: 'Task updated', data: task });
  } catch (error) {
    next(error);
  }
};

const deleteTaskHandler = async (req, res, next) => {
  try {
    await deleteTask(req.params.id, req.user._id, req.user.role === 'admin');
    return apiResponse.success(res, 200, { message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};

const completeTask = async (req, res, next) => {
  try {
    const task = await updateTask(req.params.id, { status: 'completed' }, req.user._id, req.user.role === 'admin');
    return apiResponse.success(res, 200, { message: 'Task marked complete', data: task });
  } catch (error) {
    next(error);
  }
};

module.exports = { listTasks, getTask, createTaskHandler, updateTaskHandler, deleteTaskHandler, completeTask };
