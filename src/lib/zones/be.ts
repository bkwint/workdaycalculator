import { selectHolidays, type HolidayCalculator } from './common.js';

export const holidays = [
  'nieuwjaarsdag',
  'paasmaandag',
  'dag van de arbeid',
  'O.H. Hemelvaart',
  'pinkstermaandag',
  'nationale feestdag',
  'O.L.V hemelvaart',
  'allerheiligen',
  'wapenstilstand',
  'eerste kerstdag',
] as const;

export type BeHoliday = (typeof holidays)[number];

const be: HolidayCalculator = (year, excludeHolidays, easterDate) => {
  const fromEaster = (days: number): string => easterDate.plus({ days }).toISODate();

  const dates: Record<BeHoliday, string | undefined> = {
    'nieuwjaarsdag': `${year}-01-01`,
    'paasmaandag': fromEaster(1),
    'dag van de arbeid': `${year}-05-01`,
    'O.H. Hemelvaart': fromEaster(39),
    'pinkstermaandag': fromEaster(50),
    'nationale feestdag': `${year}-07-21`,
    'O.L.V hemelvaart': `${year}-08-15`,
    'allerheiligen': `${year}-11-01`,
    'wapenstilstand': `${year}-11-11`,
    'eerste kerstdag': `${year}-12-25`,
  };

  return selectHolidays(dates, excludeHolidays);
};

export default be;
