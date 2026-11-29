import OutOfRangeError from './errors/OutOfRangeError.js';
import type { CacheInterface, CacheReader } from './interfaces/CacheInterface.js';

class Workdays {
  private readonly configs = new Map<string, CacheInterface>();
  private readonly cache: CacheReader;

  constructor(cache: CacheReader) {
    this.cache = cache;
  }

  /**
   * Lazyloading the data for the given reference such that we
   * do not consume more memory than is strictly required
   */
  private load(ref: string): CacheInterface {
    let config = this.configs.get(ref);

    if (!config) {
      config = this.cache.get(ref);
      this.configs.set(ref, config);
    }

    return config;
  }

  /** Index of the first workday on or after the given date */
  private indexOf(config: CacheInterface, date: string): number {
    const index = date >= config.startDate && date <= config.endDate
      ? config.dayToIndex[date]
      : undefined;

    if (index === undefined) {
      throw new OutOfRangeError(
        `Date ${date} is outside the configured range ${config.startDate} - ${config.endDate}`
      );
    }

    return index;
  }

  /**
   * Tells if a given date is a workday
   *
   * @param date yyyy-MM-dd
   */
  public isWorkday(ref: string, date: string): boolean {
    const config = this.load(ref);

    return config.days[this.indexOf(config, date)] === date;
  }

  /**
   * Fetches the workday that is workdaysToAdd workdays after the given date.
   * The given date itself is never counted, so adding 1 to a Monday gives
   * Tuesday and adding 1 to a Saturday gives Monday.
   *
   * @param date yyyy-MM-dd
   * @param workdaysToAdd integer >= 1
   * @returns yyyy-MM-dd
   */
  public getWorkday(ref: string, date: string, workdaysToAdd: number): string {
    const config = this.load(ref);
    const index = this.indexOf(config, date);

    // skip the date itself when it is a workday
    const firstAfter = config.days[index] === date ? index + 1 : index;
    const result = config.days[firstAfter + workdaysToAdd - 1];

    if (result === undefined) {
      throw new OutOfRangeError(
        `Result lies beyond the configured range (ends ${config.endDate}), increase numberOfYears`
      );
    }

    return result;
  }

  /**
   * Flushes the workdays currently in memory such that we can lazy load them again from the
   * disk cache
   */
  public flush(ref: string): void {
    this.configs.delete(ref);
  }
}

export default Workdays;
