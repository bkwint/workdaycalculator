import Joi from 'joi';
import ref from '../domain/ref.js';
import isoDate from '../domain/isoDate.js';

export default Joi.object().keys({
    ref,
    date: isoDate.required(),
});
