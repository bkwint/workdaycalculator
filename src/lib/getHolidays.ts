import { easter } from 'date-easter';
import { DateTime } from 'luxon';

import { zones, type Zone } from './zones/index.js';

const getHolidays = (year: number, zone: Zone, excludeHolidays: readonly string[] = []): string[] => {
  const { month, day } = easter(year);
  const easterDate = DateTime.fromObject({ year, month, day });

  if (!easterDate.isValid) {
    throw new Error(`Could not determine the easter date for ${year}`);
  }

  return zones[zone].calculate(year, excludeHolidays, easterDate);
};

export default getHolidays;
