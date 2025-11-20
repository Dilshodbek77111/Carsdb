const Category = require('../models/Category');
const Car = require('../models/Car');
const logger = require('../config/logger');

exports.createCategory = async (req, res) => {
  const { name, description } = req.body;
  const exists = await Category.findOne({ name });
  if (exists) return res.status(400).json({ message: 'Category already exists' });

  const cat = new Category({ name, description });
  await cat.save();
  logger.info('Category created', { userId: req.user._id, categoryId: cat._id });
  res.status(201).json(cat);
};

exports.getCategories = async (req, res) => {
  const cats = await Category.find();
  res.json(cats);
};

exports.getCategory = async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) return res.status(404).json({ message: 'Category not found' });
  res.json(cat);
};

exports.updateCategory = async (req, res) => {
  const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!cat) return res.status(404).json({ message: 'Category not found' });
  logger.info('Category updated', { userId: req.user._id, categoryId: cat._id });
  res.json(cat);
};

exports.deleteCategory = async (req, res) => {
  const cat = await Category.findByIdAndDelete(req.params.id);
  if (!cat) return res.status(404).json({ message: 'Category not found' });
  await Car.deleteMany({ category: req.params.id });
  logger.info('Category deleted', { userId: req.user._id, categoryId: req.params.id });
  res.json({ message: 'Category and its cars deleted' });
};

exports.getCarsByCategory = async (req, res) => {
  const cars = await Car.find({ category: req.params.id }).populate('category', 'name');
  res.json(cars);
};
