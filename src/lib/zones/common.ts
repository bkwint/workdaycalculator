import type { DateTime } from 'luxon';

/**
 * Calculates the holiday dates (yyyy-MM-dd) of a zone for the given year,
 * leaving out the holidays named in excludeHolidays.
 */
export type HolidayCalculator = (
  year: number,
  excludeHolidays: readonly string[],
  easterDate: DateTime<true>,
) => string[];

/**
 * Picks the dates of all holidays that are not excluded. Typing the input as a
 * Record over the zone's holiday names guarantees every named holiday has an
 * entry; undefined means it does not occur this year.
 */
export const selectHolidays = <Name extends string>(
  dates: Record<Name, string | undefined>,
  excludeHolidays: readonly string[],
): string[] =>
  Object.entries<string | undefined>(dates)
    .filter((entry): entry is [string, string] => entry[1] !== undefined && !excludeHolidays.includes(entry[0]))
    .map(([, date]) => date);
