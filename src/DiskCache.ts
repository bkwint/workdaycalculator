import IOBase from './IOBase.js';
import cacheFileSchema from './validation/domain/cacheFile.js';
import { parseStoredData } from './validation/validators.js';
import type { CacheFileInterface, CacheInterface, CacheReader } from './interfaces/CacheInterface.js';
import type { ConfigInterface } from './interfaces/ConfigInterface.js';

class DiskCache extends IOBase implements CacheReader {
  constructor(baseDir: string = './.cache') {
    super(baseDir);
  }

  private read(ref: string): CacheFileInterface {
    return parseStoredData(cacheFileSchema, this.readJson(ref), `Cache file of ${ref}`);
  }

  public get(ref: string): CacheInterface {
    return this.read(ref).cache;
  }

  public getConfig(ref: string): ConfigInterface {
    return this.read(ref).config;
  }

  public write(ref: string, cache: CacheInterface, config: ConfigInterface): void {
    const file: CacheFileInterface = { config, cache };
    this.writeJson(ref, file);
  }
}

export default DiskCache;
