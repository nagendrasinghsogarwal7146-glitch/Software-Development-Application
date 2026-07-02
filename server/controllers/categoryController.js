const Category = require('../models/Category');
const apiResponse = require('../helpers/apiResponse');

const listCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ createdBy: req.user._id }).sort('name');
    return apiResponse.success(res, 200, { data: categories });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const existing = await Category.findOne({ name: req.body.name.trim(), createdBy: req.user._id });
    if (existing) return apiResponse.error(res, 400, 'Category already exists.');
    const category = await Category.create({ name: req.body.name.trim(), color: req.body.color || '#4E6EF2', createdBy: req.user._id });
    return apiResponse.success(res, 201, { message: 'Category created', data: category });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      { name: req.body.name.trim(), color: req.body.color || '#4E6EF2' },
      { new: true, runValidators: true }
    );
    if (!category) return apiResponse.error(res, 404, 'Category not found');
    return apiResponse.success(res, 200, { message: 'Category updated', data: category });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
    if (!category) return apiResponse.error(res, 404, 'Category not found');
    return apiResponse.success(res, 200, { message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { listCategories, createCategory, updateCategory, deleteCategory };
