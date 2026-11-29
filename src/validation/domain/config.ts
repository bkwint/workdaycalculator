import Joi from 'joi';
import isoDate from './isoDate.js';

export default Joi.object().keys({
  zone: Joi.string().valid('nl', 'be').required(),
  workdays: Joi.array().items(Joi.number().integer().valid(1, 2, 3, 4, 5, 6, 7)).required(),
  numberOfYears: Joi.number().integer().min(0).required(),
  exclude: Joi.array().items(isoDate).optional().default([]),
  excludeHolidays: Joi.array().items(Joi.string()).optional().default([]),
});
