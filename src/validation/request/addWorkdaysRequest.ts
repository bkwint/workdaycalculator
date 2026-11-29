import Joi from 'joi';
import ref from '../domain/ref.js';
import isoDate from '../domain/isoDate.js';
import type { AddWorkdaysValidationResultInterface } from '../../interfaces/validation/AddWorkdaysValidationResultInterface.js';

export default Joi.object<AddWorkdaysValidationResultInterface>({
  ref,
  date: isoDate.required(),
  add: Joi.number().integer().min(1).required(),
});
