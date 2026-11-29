import HttpError from './HttpError.js';

class OutOfRangeError extends HttpError {
  constructor(message: string) {
    super(message, 400);
  }
}

export default OutOfRangeError;
