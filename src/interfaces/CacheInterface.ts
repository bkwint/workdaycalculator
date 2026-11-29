import type { ConfigInterface } from './ConfigInterface.js';

export interface CacheInterface {
  /** first date covered by the cache, yyyy-MM-dd */
  startDate: string;
  /** last date covered by the cache, yyyy-MM-dd */
  endDate: string;
  /** every date in the range mapped to the index of the first workday on or after it */
  dayToIndex: Record<string, number>;
  /** all workdays in the range, ascending */
  days: string[];
}

/** The contents of a cache file on disk */
export interface CacheFileInterface {
  config: ConfigInterface;
  cache: CacheInterface;
}

/** Anything workday lookups can be read from */
export interface CacheReader {
  get(ref: string): CacheInterface;
}
