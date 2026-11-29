import type { WeekdayNumbers } from 'luxon';
import type { Zone } from '../lib/zones/index.js';

export interface ConfigInterface {
  zone: Zone;
  /** ISO weekdays: 1 = Monday ... 7 = Sunday */
  workdays: WeekdayNumbers[];
  numberOfYears: number;
  /** extra non-working dates, yyyy-MM-dd */
  exclude: string[];
  /** names of holidays (see the zone) that count as workdays */
  excludeHolidays: string[];
}
