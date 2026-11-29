import Joi from 'joi';
import ref from '../domain/ref.js';
import config from '../domain/config.js';

export default Joi.object().keys({
  ref,
  body: config.required(),
});
