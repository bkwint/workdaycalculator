import Joi from 'joi';
import config from './config.js';
import type { CacheFileInterface, CacheInterface } from '../../interfaces/CacheInterface.js';

const cache = Joi.object<CacheInterface>({
  startDate: Joi.string().required(),
  endDate: Joi.string().required(),
  dayToIndex: Joi.object().pattern(Joi.string(), Joi.number().integer().min(0)).required(),
  days: Joi.array().items(Joi.string()).required(),
});

export default Joi.object<CacheFileInterface>({
  config: config.required(),
  cache: cache.required(),
});
