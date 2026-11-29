import HttpError from './HttpError.js';

class ZoneNotFoundError extends HttpError {
  constructor(message: string) {
    super(message, 404);
  }
}

export default ZoneNotFoundError;
