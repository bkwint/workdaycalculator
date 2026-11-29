import Joi from 'joi';
import isoDate from './isoDate.js';
import { zoneNames } from '../../lib/zones/index.js';
import type { ConfigInterface } from '../../interfaces/ConfigInterface.js';

export default Joi.object<ConfigInterface>({
  zone: Joi.string().valid(...zoneNames).required(),
  workdays: Joi.array().items(Joi.number().integer().valid(1, 2, 3, 4, 5, 6, 7)).required(),
  numberOfYears: Joi.number().integer().min(0).required(),
  exclude: Joi.array().items(isoDate).default([]),
  excludeHolidays: Joi.array().items(Joi.string()).default([]),
});
