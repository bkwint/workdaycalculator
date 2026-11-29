import { DateTime } from 'luxon';

import getHolidays from './getHolidays.js';
import type { ConfigInterface } from '../interfaces/ConfigInterface.js';
import type { CacheInterface } from '../interfaces/CacheInterface.js';

/**
 * Generates the workday cache from January 1st of the current year up to and
 * including December 31st of (current year + numberOfYears).
 */
const generate = (config: ConfigInterface, today: DateTime = DateTime.now()): CacheInterface => {
  const startYear = today.year;
  const endYear = startYear + config.numberOfYears;
  const startDate = DateTime.fromObject({ year: startYear, month: 1, day: 1 });
  const endDate = DateTime.fromObject({ year: endYear, month: 12, day: 31 });

  if (!startDate.isValid || !endDate.isValid) {
    throw new Error(`Cannot generate workdays for ${startYear} - ${endYear}`);
  }

  // generate the holidays for every year in the range (end year included)
  const holidays = new Set<string>();
  for (let year = startYear; year <= endYear; year += 1) {
    for (const holiday of getHolidays(year, config.zone, config.excludeHolidays)) {
      holidays.add(holiday);
    }
  }

  const exclude = new Set(config.exclude);
  const weekdays = new Set(config.workdays);

  const workdays: CacheInterface = {
    startDate: startDate.toISODate(),
    endDate: endDate.toISODate(),
    dayToIndex: {},
    days: [],
  };

  // every date maps to the index of the first workday on or after that date
  let current = startDate;
  while (current <= endDate) {
    const iso = current.toISODate();
    workdays.dayToIndex[iso] = workdays.days.length;

    if (
      !holidays.has(iso) &&             // if is no holiday
      weekdays.has(current.weekday) &&  // and it is a workday of the week
      !exclude.has(iso)                 // and it is not a special excluded day
    ) {
      workdays.days.push(iso);
    }

    current = current.plus({ days: 1 });
  }

  return workdays;
};

export default generate;
