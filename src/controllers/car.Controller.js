const Car = require('../models/Car');
const logger = require('../config/logger');

exports.createCar = async (req, res) => {
  const car = new Car(req.body);
  await car.save();
  logger.info('Car created', { userId: req.user._id, carId: car._id });
  res.status(201).json(car);
};

exports.getCars = async (req, res) => {
  const cars = await Car.find().populate('category', 'name');
  res.json(cars);
};

exports.getCar = async (req, res) => {
  const car = await Car.findById(req.params.id).populate('category', 'name');
  if (!car) return res.status(404).json({ message: 'Car not found' });
  res.json(car);
};

exports.updateCar = async (req, res) => {
  const car = await Car.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!car) return res.status(404).json({ message: 'Car not found' });
  logger.info('Car updated', { userId: req.user._id, carId: car._id });
  res.json(car);
};

exports.deleteCar = async (req, res) => {
  const car = await Car.findByIdAndDelete(req.params.id);
  if (!car) return res.status(404).json({ message: 'Car not found' });
  logger.info('Car deleted', { userId: req.user._id, carId: req.params.id });
  res.json({ message: 'Car deleted' });
};
