import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import Joi from 'joi';

// Joi validation schema's
import {
  validateGetConfigRequest,
  validatePutConfigRequest,
  validateAddWorkdaysRequest,
  validateIsWorkdayRequest,
} from './validation/validators.js';

// business logic classes
import Workdays from './Workdays.js';
import DiskCache from './DiskCache.js';
import Config from './Config.js';

import { isZone, zones } from './lib/zones/index.js';
import errorMessage from './lib/errorMessage.js';
import ZoneNotFoundError from './errors/ZoneNotFoundError.js';
import HttpError from './errors/HttpError.js';
import basicAuth, { type Credentials } from './middleware/basicAuth.js';
import type { ApiFailure, ApiResponse } from './types/api.js';

export interface AppOptions {
  configDir?: string | undefined;
  cacheDir?: string | undefined;
  // credentials for the PUT config endpoint; without them that endpoint is disabled
  credentials?: Credentials | undefined;
}

/**
 * Wraps a handler that returns (a promise of) its result: the result is sent
 * as a typed success response, anything thrown goes to the error handler.
 */
const handle = <Result>(handler: (req: Request) => Result | Promise<Result>) =>
  async (req: Request, res: Response<ApiResponse<Result>>, next: NextFunction): Promise<void> => {
    try {
      const result = await handler(req);
      res.json({ status: 'SUCCESS', result });
    } catch (e) {
      next(e);
    }
  };

/** HTTP status for anything thrown while handling a request */
const statusOf = (err: unknown): number => {
  if (Joi.isError(err)) {
    return 400;
  }
  if (err instanceof HttpError) {
    return err.status;
  }
  // errors raised by express itself, e.g. a malformed JSON body
  if (err instanceof Error && 'status' in err && typeof err.status === 'number') {
    return err.status;
  }
  return 500;
};

export const createApp = (options: AppOptions = {}): Express => {
  // create the express application
  const app = express();
  app.use(express.json());

  // Setup the application
  const cache = new DiskCache(options.cacheDir);
  const workdays = new Workdays(cache);
  const config = new Config(cache, workdays, options.configDir);

  // regenerates all the configs and puts then in memory
  // and on disk if the config has changed
  if (!config.regenerateCache()) {
    console.error('Not all configurations could be loaded, see the errors above');
  }

  // define all the endpoints
  app.get('/v1/:ref/isWorkday/:date', handle(async (req): Promise<boolean> => {
    const { ref, date } = await validateIsWorkdayRequest(req.params);
    return workdays.isWorkday(ref, date);
  }));

  app.get('/v1/:ref/addWorkdays/:date/:add', handle(async (req): Promise<string> => {
    const { ref, date, add } = await validateAddWorkdaysRequest(req.params);
    return workdays.getWorkday(ref, date, add);
  }));

  app.get('/v1/:ref/config', handle(async (req) => {
    const { ref } = await validateGetConfigRequest(req.params);
    return config.get(ref);
  }));

  app.put('/v1/:ref/config', basicAuth(options.credentials), handle(async (req): Promise<void> => {
    const { ref, body } = await validatePutConfigRequest({
      ref: req.params['ref'],
      body: req.body,
    });

    // write the body to the config file
    config.write(ref, body);
  }));

  app.get('/v1/holidays/:zone', handle((req): readonly string[] => {
    const zone = req.params['zone'] ?? '';

    if (!isZone(zone)) {
      throw new ZoneNotFoundError(`Zone ${zone} not found`);
    }

    return zones[zone].holidayNames;
  }));

  // express recognises error handlers by their 4 arguments
  app.use((err: unknown, _req: Request, res: Response<ApiFailure>, _next: NextFunction): void => {
    const status = statusOf(err);

    if (status >= 500) {
      console.error(err);
    }

    res.status(status).json({
      status: 'FAILED',
      // do not leak internal details (such as file paths) on unexpected errors
      message: status >= 500 ? 'Internal server error' : errorMessage(err),
    });
  });

  return app;
};
