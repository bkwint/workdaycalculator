import path from 'path';
import fs from 'fs';
import { DateTime } from 'luxon';
import type DiskCache from './DiskCache.js';
import type Workdays from './Workdays.js';

import generate from './lib/generate.js';
import errorMessage from './lib/errorMessage.js';
import IOBase from './IOBase.js';
import configSchema from './validation/domain/config.js';
import { parseStoredData } from './validation/validators.js';
import type { ConfigInterface } from './interfaces/ConfigInterface.js';

class Config extends IOBase {
  private readonly workdays: Workdays;
  private readonly cache: DiskCache;

  constructor(cache: DiskCache, workdays: Workdays, baseDir: string = './.config') {
    super(baseDir);
    this.workdays = workdays;
    this.cache = cache;
  }

  /** Reads and validates the config of a ref */
  public get(ref: string): ConfigInterface {
    return parseStoredData(configSchema, this.readJson(ref), `Configuration ${ref}`);
  }

  public write(ref: string, config: ConfigInterface): void {
    this.writeJson(ref, config);

    this.cache.write(ref, generate(config), config);
    this.workdays.flush(ref);
  }

  /**
   * Reads all the config files, validates them and regenerates the cache for
   * every config that changed or whose cache no longer starts in the current year.
   * A broken config is logged and skipped; it does not stop the others.
   *
   * @returns true when every config was processed successfully
   */
  public regenerateCache(): boolean {
    let refs: string[];
    try {
      refs = fs.readdirSync(path.resolve(this.baseDir))
        .filter((item) => item.endsWith('.json'))
        .map((item) => item.slice(0, -'.json'.length));
    } catch (e) {
      console.error(`Could not read config directory ${this.baseDir}:`, errorMessage(e));
      return false;
    }

    const currentYear = String(DateTime.now().year);
    let success = true;

    for (const ref of refs) {
      try {
        const currentConfig = this.get(ref);

        // try to get the old configuration and cache to make a compare
        let oldConfig: ConfigInterface | undefined;
        let oldStartDate: string | undefined;
        try {
          oldConfig = this.cache.getConfig(ref);
          oldStartDate = this.cache.get(ref).startDate;
        } catch {
          // no (valid) cache yet: it will be generated below
        }

        const changed = JSON.stringify(currentConfig) !== JSON.stringify(oldConfig);
        const stale = !oldStartDate?.startsWith(currentYear);

        if (changed || stale) {
          this.write(ref, currentConfig);
        }
      } catch (e) {
        success = false;
        console.error(`Skipping config ${ref}:`, errorMessage(e));
      }
    }

    return success;
  }
}

export default Config;
