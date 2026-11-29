import { DateTime } from 'luxon';
import { selectHolidays, type HolidayCalculator } from './common.js';

export const holidays = [
  'nieuwjaar',
  'eerste paasdag',
  'tweede paasdag',
  'koningsdag',
  'hemelvaartsdag',
  'eerste pinksterdag',
  'tweede pinksterdag',
  'eerste kerstdag',
  'tweede kerstdag',
  'bevrijdingsdag',
] as const;

export type NlHoliday = (typeof holidays)[number];

const nl: HolidayCalculator = (year, excludeHolidays, easterDate) => {
  const fromEaster = (days: number): string => easterDate.plus({ days }).toISODate();

  // when April 27th is a Sunday, koningsdag is celebrated on Saturday April 26th
  const koningsdagIsSunday = DateTime.fromObject({ year, month: 4, day: 27 }).weekday === 7;

  const dates: Record<NlHoliday, string | undefined> = {
    'nieuwjaar': `${year}-01-01`,
    'eerste paasdag': fromEaster(0),
    'tweede paasdag': fromEaster(1),
    'koningsdag': koningsdagIsSunday ? `${year}-04-26` : `${year}-04-27`,
    'hemelvaartsdag': fromEaster(39),
    'eerste pinksterdag': fromEaster(49),
    'tweede pinksterdag': fromEaster(50),
    'eerste kerstdag': `${year}-12-25`,
    'tweede kerstdag': `${year}-12-26`,
    // 5th of may is a national holiday every 5 years
    'bevrijdingsdag': year % 5 === 0 ? `${year}-05-05` : undefined,
  };

  return selectHolidays(dates, excludeHolidays);
};

export default nl;
