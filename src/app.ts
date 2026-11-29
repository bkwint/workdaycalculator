import express, { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

// // Joi validation schema's
import { 
  validateGetConfigRequest, 
  validatePutConfigRequest, 
  validateAddWorkdaysRequest, 
  validateIsWorkdayRequest 
} from './validation/validators.js';

// business logic classes
import Workdays from './Workdays.js';
import DiskCache from './DiskCache.js';
import Config from './Config.js';

import { holidays as nl } from './lib/zones/nl.js';
import { holidays as be } from './lib/zones/be.js';
import ZoneNotFoundError from './errors/ZoneNotFoundError.js';
import HttpError from './errors/HttpError.js';
import basicAuth, { Credentials } from './middleware/basicAuth.js';

export interface AppOptions {
  configDir?: string,
  cacheDir?: string,
  // credentials for the PUT config endpoint; without them that endpoint is disabled
  credentials?: Credentials,
}

export const createApp = (options: AppOptions = {}) => {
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
  app.get('/v1/:ref/isWorkday/:date', async (req, res, next): Promise<void> => {
    try {
      const { ref, date } = await validateIsWorkdayRequest(req.params);

      res.json({
        status: 'SUCCESS',
        result: workdays.isWorkday(ref, date)
      });
    } catch (e) {
      next(e);
    }
  });

  app.get('/v1/:ref/addWorkdays/:date/:add', async (req, res, next): Promise<void> => {
    try {
      const { ref, date, add } = await validateAddWorkdaysRequest(req.params);

      res.json({
        status: 'SUCCESS',
        result: workdays.getWorkday(ref, date, add)
      });
    } catch (e) {
      next(e);
    }
  });

  app.get('/v1/:ref/config', async (req, res, next): Promise<void> => {
    try {
      const { ref } = await validateGetConfigRequest(req.params);

      res.json({
        status: 'SUCCESS',
        result: config.get(ref)
      });
    } catch (e) {
      next(e);
    }  
  });

  app.put('/v1/:ref/config', basicAuth(options.credentials), async (req, res, next): Promise<void> => {
    try {
      const { ref, body } = await validatePutConfigRequest({
        ref: req.params?.ref,
        body: req.body
      })

      // write the body to the config file
      config.write(ref, body);  

      res.json({
        status: 'SUCCESS',
      });
    } catch (e) {
      next(e);
    }
  });

  app.get('/v1/holidays/:zone', (req, res, next): void => {
    let holidays: string[] = [];
    switch (req.params?.zone) {
      case 'nl':
        holidays = nl;
        break;
      case 'be':
        holidays = be;
        break;
      default:
        // pass to the error handler: a throw here would not be caught by express
        return next(new ZoneNotFoundError(`Zone ${req.params?.zone} not found`));
    }

    res.json({
      status: 'SUCCESS',
      result: holidays
    });
  })

  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    let status = 500;
    if (Joi.isError(err)) {
      status = 400;
    } else if (typeof (err as HttpError).status === 'number') {
      status = (err as HttpError).status;
    }

    if (status === 500) {
      console.error(err);
    }

    res.status(status).json({
      status: 'FAILED',
      // do not leak internal details (such as file paths) on unexpected errors
      message: status === 500 ? 'Internal server error' : err.message
    });
  });

  return app;
};
