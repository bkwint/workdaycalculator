import Joi from 'joi';
import ref from '../domain/ref.js';
import isoDate from '../domain/isoDate.js';
import type { IsWorkdayValidationResultInterface } from '../../interfaces/validation/IsWorkdayValidationResultInterface.js';

export default Joi.object<IsWorkdayValidationResultInterface>({
  ref,
  date: isoDate.required(),
});
