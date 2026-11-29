import fs from 'fs';
import CacheInterface from './interfaces/CacheInterface.js';
import IOBase from './IOBase.js';
import path from 'path';
import type ConfigInterface from './interfaces/ConfigInterface.js';
import NotFoundError from './errors/NotFoundError.js';

class DiskCache extends IOBase {
  constructor(baseDir: string = './.cache') {
    super(baseDir);
  }

  private read(ref: string): { config: ConfigInterface, cache: CacheInterface } {
    const jsonPath = path.resolve(this.baseDir, `${ref}.json`);

    // make sure we can only read from the given path
    this.assertValidPath(jsonPath);

    if (!fs.existsSync(jsonPath)) {
      throw new NotFoundError(`Configuration ${ref} not found`);
    }

    return JSON.parse(fs.readFileSync(jsonPath).toString());
  }

  public get(ref: string): CacheInterface {
    return this.read(ref).cache;
  }

  public getConfig(ref: string): ConfigInterface {
    return this.read(ref).config;
  }

  public write(ref: string, body: CacheInterface, config: ConfigInterface): void {
    const jsonPath = path.resolve(this.baseDir, `${ref}.json`);

    // make sure we can only read from the given path
    this.assertValidPath(jsonPath);

    return fs.writeFileSync(jsonPath, JSON.stringify({
      config,
      cache: body
    }, null, 2));
  }
}

export default DiskCache;
