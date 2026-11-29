import path from 'path';
import fs from 'fs';
import { DateTime } from 'luxon';
import DiskCache from "./DiskCache.js";
import Workdays from "./Workdays.js";

import generate from './lib/generate.js';
import ConfigInterface from './interfaces/ConfigInterface.js';
import IOBase from './IOBase.js';
import NotFoundError from './errors/NotFoundError.js';
import configSchema from './validation/domain/config.js';

class Config extends IOBase {
  private workdays: Workdays;
  private cache: DiskCache;

  constructor(cache: DiskCache, workdays: Workdays, baseDir = './.config') {
    super(baseDir);
    this.workdays = workdays;
    this.cache = cache;
  }

  public get(ref: string): ConfigInterface {
    const jsonPath = path.resolve(this.baseDir, `${ref}.json`);

    // make sure we can only read from the given path
    this.assertValidPath(jsonPath);

    if (!fs.existsSync(jsonPath)) {
      throw new NotFoundError(`Configuration ${ref} not found`);
    }

    return JSON.parse(fs.readFileSync(jsonPath).toString());
  }

  public write(ref: string, config: ConfigInterface): void {
    const jsonPath = path.resolve(this.baseDir, `${ref}.json`);

    // make sure we can only read from the given path
    this.assertValidPath(jsonPath);

    fs.writeFileSync(jsonPath, JSON.stringify(config, null, 2));

    this.cache.write(ref, generate(config), config);
    this.workdays.flush(ref);
  }

  /**
   * Reads all the config files, validates them and regenerates the cache for
   * every config that changed or whose cache no longer starts in the current year.
   * A broken config is logged and skipped; it does not stop the others.
   *
   * @returns boolean true when every config was processed successfully
   */
  public regenerateCache(): boolean {
    let refs: string[];
    try {
      refs = fs.readdirSync(path.resolve(this.baseDir))
        .filter((item) => item.endsWith('.json'))
        .map((item) => item.substring(0, item.length - 5));
    } catch (e) {
      console.error(`Could not read config directory ${this.baseDir}:`, (e as Error).message);
      return false;
    }

    const currentYear = String(DateTime.now().year);
    let success = true;

    for (const ref of refs) {
      try {
        const { value: currentConfig, error } = configSchema.validate(this.get(ref), { convert: true });
        if (error) {
          throw error;
        }

        // try to get the old configuration and cache to make a compare
        let oldConfig = {};
        let oldStartDate: string | undefined;
        try {
          oldConfig = this.cache.getConfig(ref);
          oldStartDate = this.cache.get(ref).startDate;
        } catch (e) {}

        const changed = JSON.stringify(currentConfig) !== JSON.stringify(oldConfig);
        const stale = !oldStartDate || !oldStartDate.startsWith(currentYear);

        if (changed || stale) {
          this.write(ref, currentConfig);
        }
      } catch (e) {
        success = false;
        console.error(`Skipping config ${ref}:`, (e as Error).message);
      }
    }

    return success;
  }
};

export default Config;
