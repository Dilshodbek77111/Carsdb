const Joi = require('joi');
const mongoose = require('mongoose');

const objectId = (value, helpers) => {
  if (!mongoose.Types.ObjectId.isValid(value)) return helpers.error('any.invalid');
  return value;
};

const carCreate = Joi.object({
  name: Joi.string().min(1).max(200).required(),
  brand: Joi.string().min(1).max(100).required(),
  price: Joi.number().positive().required(),
  year: Joi.number().integer().min(1886).max(new Date().getFullYear()).optional(),
  specs: Joi.object().optional(),
  category: Joi.string().custom(objectId).required()
});

const carUpdate = Joi.object({
  name: Joi.string().min(1).max(200),
  brand: Joi.string().min(1).max(100),
  price: Joi.number().positive(),
  year: Joi.number().integer().min(1886).max(new Date().getFullYear()),
  specs: Joi.object(),
  category: Joi.string().custom(objectId)
});

module.exports = { carCreate, carUpdate };
