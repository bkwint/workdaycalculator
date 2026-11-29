import fs from 'fs';
import path from 'path';
import NotFoundError from './errors/NotFoundError.js';

abstract class IOBase {
  protected readonly baseDir: string;

  constructor(baseDir: string) {
    this.baseDir = path.resolve(baseDir);
  }

  /** Absolute path of the json file for a ref, guaranteed to be inside baseDir */
  protected pathFor(ref: string): string {
    const jsonPath = path.resolve(this.baseDir, `${ref}.json`);

    if (!jsonPath.startsWith(this.baseDir + path.sep)) {
      throw new Error('Invalid data requested');
    }

    return jsonPath;
  }

  /** Reads and parses the json file of a ref; its contents are not trusted yet */
  protected readJson(ref: string): unknown {
    const jsonPath = this.pathFor(ref);

    if (!fs.existsSync(jsonPath)) {
      throw new NotFoundError(`Configuration ${ref} not found`);
    }

    const contents: unknown = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    return contents;
  }

  protected writeJson(ref: string, data: unknown): void {
    fs.writeFileSync(this.pathFor(ref), JSON.stringify(data, null, 2));
  }
}

export default IOBase;
