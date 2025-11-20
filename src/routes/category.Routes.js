const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const validate = require('../middleware/validate');
const { categoryCreate, categoryUpdate } = require('../validators/categoryValidator');
const protect = require('../middleware/authMiddleware');

router.get('/', categoryController.getCategories);
router.get('/:id', categoryController.getCategory);
router.get('/:id/cars', categoryController.getCarsByCategory);

router.post('/', protect, validate(categoryCreate), categoryController.createCategory);
router.put('/:id', protect, validate(categoryUpdate), categoryController.updateCategory);
router.delete('/:id', protect, categoryController.deleteCategory);

module.exports = router;
