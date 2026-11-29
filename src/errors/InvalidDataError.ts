/**
 * Data read from disk does not have the expected shape. Not an HttpError, so
 * it is reported as a 500: the client did nothing wrong.
 */
class InvalidDataError extends Error {}

export default InvalidDataError;
