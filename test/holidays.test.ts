import { describe, it, expect } from 'vitest';
import getHolidays from '../src/lib/getHolidays.js';
import { isZone, zoneNames, zones } from '../src/lib/zones/index.js';

describe('nl holidays', () => {
  it('returns the fixed and Easter based holidays (Easter 2026 = April 5th)', () => {
    expect(getHolidays(2026, 'nl', []).sort()).toEqual([
      '2026-01-01', // nieuwjaar
      '2026-04-05', // eerste paasdag
      '2026-04-06', // tweede paasdag
      '2026-04-27', // koningsdag
      '2026-05-14', // hemelvaartsdag
      '2026-05-24', // eerste pinksterdag
      '2026-05-25', // tweede pinksterdag
      '2026-12-25', // eerste kerstdag
      '2026-12-26', // tweede kerstdag
    ]);
  });

  it('moves koningsdag to April 26th when April 27th is a Sunday', () => {
    const holidays = getHolidays(2025, 'nl', []);
    expect(holidays).toContain('2025-04-26');
    expect(holidays).not.toContain('2025-04-27');
  });

  it('adds bevrijdingsdag every 5 years', () => {
    expect(getHolidays(2025, 'nl', [])).toContain('2025-05-05');
    expect(getHolidays(2026, 'nl', [])).not.toContain('2026-05-05');
  });

  it('leaves out excluded holidays', () => {
    const holidays = getHolidays(2026, 'nl', ['koningsdag', 'tweede kerstdag']);
    expect(holidays).not.toContain('2026-04-27');
    expect(holidays).not.toContain('2026-12-26');
    expect(holidays).toContain('2026-12-25');
  });
});

describe('be holidays', () => {
  it('returns all 10 legal holidays', () => {
    expect(getHolidays(2026, 'be', []).sort()).toEqual([
      '2026-01-01', // nieuwjaarsdag
      '2026-04-06', // paasmaandag
      '2026-05-01', // dag van de arbeid
      '2026-05-14', // O.H. Hemelvaart
      '2026-05-25', // pinkstermaandag
      '2026-07-21', // nationale feestdag
      '2026-08-15', // O.L.V hemelvaart
      '2026-11-01', // allerheiligen
      '2026-11-11', // wapenstilstand
      '2026-12-25', // eerste kerstdag
    ]);
  });
});

describe('zones', () => {
  it('recognises the supported zones', () => {
    expect(zoneNames).toEqual(['nl', 'be']);
    expect(isZone('nl')).toBe(true);
    expect(isZone('xx')).toBe(false);
    expect(isZone('toString')).toBe(false); // not fooled by Object.prototype
  });

  it.each(zoneNames)('%s: every holiday name can be excluded', (zone) => {
    // excluding all names must leave no holidays, so no name is missing a date
    for (const year of [2025, 2026]) {
      expect(getHolidays(year, zone, zones[zone].holidayNames)).toEqual([]);
    }
  });
});
