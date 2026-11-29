import { createHash, timingSafeEqual } from 'crypto';
import { Request, Response, NextFunction } from 'express';
import HttpError from '../errors/HttpError.js';

export interface Credentials {
  username: string,
  password: string,
}

// hash first so both buffers have the same length for timingSafeEqual
const safeEqual = (a: string, b: string): boolean =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

/**
 * HTTP Basic authentication. When no credentials are configured the protected
 * endpoints are disabled (fail closed) instead of being left open.
 */
const basicAuth = (credentials?: Credentials) => (req: Request, res: Response, next: NextFunction): void => {
  if (!credentials) {
    return next(new HttpError('Config updates are disabled: no credentials configured on the server', 503));
  }

  const [scheme, encoded] = (req.headers.authorization ?? '').split(' ');

  if (scheme?.toLowerCase() === 'basic' && encoded) {
    const decoded = Buffer.from(encoded, 'base64').toString('utf8');
    const separator = decoded.indexOf(':');

    if (separator !== -1) {
      // compare both values so the response time does not reveal which one was wrong
      const usernameOk = safeEqual(decoded.slice(0, separator), credentials.username);
      const passwordOk = safeEqual(decoded.slice(separator + 1), credentials.password);

      if (usernameOk && passwordOk) {
        return next();
      }
    }
  }

  res.set('WWW-Authenticate', 'Basic realm="workdays", charset="UTF-8"');
  next(new HttpError('Authentication required', 401));
};

export default basicAuth;
