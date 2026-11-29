import Joi from 'joi';
import ref from '../domain/ref.js';
import config from '../domain/config.js';
import type { PutConfigValidationResultInterface } from '../../interfaces/validation/PutConfigValidationResultInterface.js';

export default Joi.object<PutConfigValidationResultInterface>({
  ref,
  body: config.required(),
});
