import type Joi from 'joi';
import addWorkdaysRequest from './request/addWorkdaysRequest.js';
import getConfigRequest from './request/getConfigRequest.js';
import putConfigRequest from './request/putConfigRequest.js';
import isWorkdayRequest from './request/isWorkdayRequest.js';
import InvalidDataError from '../errors/InvalidDataError.js';

const VALIDATOR_OPTIONS: Joi.ValidationOptions = {
  convert: true,
};

/**
 * Validates untrusted request input. Throws a Joi ValidationError (reported
 * as a 400) when the input does not match the schema.
 */
const validateRequest = <T>(schema: Joi.ObjectSchema<T>) =>
  (input: unknown): Promise<T> => schema.validateAsync(input, VALIDATOR_OPTIONS);

/**
 * Validates data read from disk. Throws an InvalidDataError (reported as a
 * 500) when the data does not match the schema.
 */
export const parseStoredData = <T>(schema: Joi.ObjectSchema<T>, input: unknown, description: string): T => {
  const { value, error } = schema.validate(input, VALIDATOR_OPTIONS);

  if (error) {
    throw new InvalidDataError(`${description} is invalid: ${error.message}`);
  }

  return value;
};

export const validateGetConfigRequest = validateRequest(getConfigRequest);
export const validatePutConfigRequest = validateRequest(putConfigRequest);
export const validateAddWorkdaysRequest = validateRequest(addWorkdaysRequest);
export const validateIsWorkdayRequest = validateRequest(isWorkdayRequest);
