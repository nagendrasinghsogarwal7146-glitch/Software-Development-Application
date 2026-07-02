const Task = require('../models/Task');
const Category = require('../models/Category');

const createTask = async (taskData) => {
  const category = await Category.findById(taskData.category);
  if (!category) throw { statusCode: 400, message: 'Category not found.' };
  return Task.create(taskData);
};

const updateTask = async (taskId, updates, userId, isAdmin) => {
  const task = await Task.findById(taskId);
  if (!task) throw { statusCode: 404, message: 'Task not found.' };
  if (!isAdmin && task.assignedTo.toString() !== userId.toString()) {
    throw { statusCode: 403, message: 'Not authorized to update this task.' };
  }
  if (updates.status === 'completed') updates.completedAt = new Date();
  if (updates.status === 'pending' && task.status === 'completed') updates.completedAt = undefined;
  Object.assign(task, updates);
  return task.save();
};

const deleteTask = async (taskId, userId, isAdmin) => {
  const task = await Task.findById(taskId);
  if (!task) throw { statusCode: 404, message: 'Task not found.' };
  if (!isAdmin && task.assignedTo.toString() !== userId.toString()) {
    throw { statusCode: 403, message: 'Not authorized to delete this task.' };
  }
  await task.deleteOne();
  return task;
};

module.exports = { createTask, updateTask, deleteTask };
