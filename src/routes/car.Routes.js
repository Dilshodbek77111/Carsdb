const express = require('express');
const router = express.Router();
const carController = require('../controllers/carController');
const validate = require('../middleware/validate');
const { carCreate, carUpdate } = require('../validators/carValidator');
const protect = require('../middleware/authMiddleware');

router.get('/', carController.getCars);
router.get('/:id', carController.getCar);

router.post('/', protect, validate(carCreate), carController.createCar);
router.put('/:id', protect, validate(carUpdate), carController.updateCar);
router.delete('/:id', protect, carController.deleteCar);

module.exports = router;
