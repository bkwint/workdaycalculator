import Joi from 'joi';
import { DateTime } from 'luxon';

/**
 * Accepts an ISO 8601 date (or date-time) string and normalises it to a
 * plain yyyy-MM-dd string, using the date as written (no timezone shifting).
 */
export default Joi.string()
  .custom((value: string, helpers) => {
    const dt = DateTime.fromISO(value, { setZone: true });

    if (!dt.isValid) {
      return helpers.error('any.invalid');
    }

    return dt.toISODate();
  }, 'ISO date')
  .messages({ 'any.invalid': '{{#label}} must be a valid ISO date (yyyy-MM-dd)' });
