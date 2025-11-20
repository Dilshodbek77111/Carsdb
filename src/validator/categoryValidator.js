const Joi = require('joi');

const categoryCreate = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  description: Joi.string().allow('', null)
});

const categoryUpdate = Joi.object({
  name: Joi.string().min(1).max(100),
  description: Joi.string().allow('', null)
});

module.exports = { categoryCreate, categoryUpdate };
