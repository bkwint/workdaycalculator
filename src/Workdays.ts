import DiskCache from "./DiskCache.js";
import CacheInterface from "./interfaces/CacheInterface.js";
import OutOfRangeError from "./errors/OutOfRangeError.js";

class Workdays {
  private configs: Map<string, CacheInterface>;
  private cache: DiskCache;

  constructor(cache: DiskCache) {
    this.configs = new Map();
    this.cache = cache;
  }

  /**
   * Lazyloading the data for the given reference such that we
   * do not consume more memory than is strictly required
   *
   * @param ref string
   */
  private load(ref: string): CacheInterface {
    let config = this.configs.get(ref);

    if (!config) {
      config = this.cache.get(ref);
      this.configs.set(ref, config);
    }

    return config;
  }

  private assertInRange(config: CacheInterface, date: string): void {
    if (date < config.startDate || date > config.endDate) {
      throw new OutOfRangeError(
        `Date ${date} is outside the configured range ${config.startDate} - ${config.endDate}`
      );
    }
  }

  /**
   * Tells if a given date is a workday
   *
   * @param ref string
   * @param date string yyyy-MM-dd
   * @returns boolean
   */
  public isWorkday(ref: string, date: string): boolean {
    const config = this.load(ref);
    this.assertInRange(config, date);

    return config.days[config.dayToIndex[date]] === date;
  }

  /**
   * Fetches the workday that is workdaysToAdd workdays after the given date.
   * The given date itself is never counted, so adding 1 to a Monday gives
   * Tuesday and adding 1 to a Saturday gives Monday.
   *
   * @param ref string
   * @param date string yyyy-MM-dd
   * @param workdaysToAdd number (>= 1)
   * @returns string
   */
  public getWorkday(ref: string, date: string, workdaysToAdd: number): string {
    const config = this.load(ref);
    this.assertInRange(config, date);

    // index of the first workday on or after the given date
    const index = config.dayToIndex[date];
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
   *
   * @param ref string
   */
  public flush(ref: string) {
    this.configs.delete(ref);
  }
};

export default Workdays;
