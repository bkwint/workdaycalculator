import { describe, it, expect } from 'vitest';
import { DateTime } from 'luxon';
import generate from '../src/lib/generate.js';
import Workdays from '../src/Workdays.js';
import OutOfRangeError from '../src/errors/OutOfRangeError.js';
import type { ConfigInterface } from '../src/interfaces/ConfigInterface.js';
import type { CacheReader } from '../src/interfaces/CacheInterface.js';

const today = DateTime.fromISO('2026-06-15');

const config = (overrides: Partial<ConfigInterface> = {}): ConfigInterface => ({
  zone: 'nl',
  numberOfYears: 1,
  workdays: [1, 2, 3, 4, 5],
  exclude: [],
  excludeHolidays: [],
  ...overrides,
});

// Workdays backed by an in-memory cache instead of the disk
const workdaysFor = (cfg: ConfigInterface) => {
  const cache = generate(cfg, today);
  const reader: CacheReader = { get: () => cache };
  return new Workdays(reader);
};

describe('generate', () => {
  it('covers January 1st of this year up to December 31st of the last year', () => {
    const cache = generate(config({ numberOfYears: 2 }), today);
    expect(cache.startDate).toBe('2026-01-01');
    expect(cache.endDate).toBe('2028-12-31');
  });

  it('applies holidays in the final year of the range', () => {
    const cache = generate(config(), today);
    expect(cache.days).not.toContain('2027-04-27'); // koningsdag, a Tuesday
    expect(cache.days).not.toContain('2027-12-25'); // eerste kerstdag
  });

  it('only includes the configured weekdays', () => {
    const cache = generate(config({ workdays: [1] }), today);
    for (const day of cache.days) {
      expect(DateTime.fromISO(day).weekday).toBe(1);
    }
  });

  it('skips excluded dates', () => {
    const cache = generate(config({ exclude: ['2026-12-01'] }), today);
    expect(cache.days).not.toContain('2026-12-01');
    expect(cache.days).toContain('2026-12-02');
  });
});

describe('isWorkday', () => {
  const workdays = workdaysFor(config({ exclude: ['2026-12-01'] }));

  it.each([
    ['2026-11-30', true],  // Monday
    ['2026-11-28', false], // Saturday
    ['2026-12-25', false], // eerste kerstdag
    ['2026-12-01', false], // excluded
    ['2027-04-27', false], // koningsdag in the final year
  ])('%s -> %s', (date, expected) => {
    expect(workdays.isWorkday('ref', date)).toBe(expected);
  });

  it('throws for dates outside the range', () => {
    expect(() => workdays.isWorkday('ref', '2025-12-31')).toThrow(OutOfRangeError);
    expect(() => workdays.isWorkday('ref', '2028-01-01')).toThrow(OutOfRangeError);
  });
});

describe('getWorkday', () => {
  const workdays = workdaysFor(config());

  it.each([
    ['2026-11-30', 1, '2026-12-01'], // Monday + 1 -> Tuesday
    ['2026-11-27', 1, '2026-11-30'], // Friday + 1 -> Monday
    ['2026-11-28', 1, '2026-11-30'], // Saturday + 1 -> Monday
    ['2026-11-30', 5, '2026-12-07'], // a full week
    ['2026-12-24', 1, '2026-12-28'], // over christmas
  ])('%s + %i -> %s', (date, add, expected) => {
    expect(workdays.getWorkday('ref', date, add)).toBe(expected);
  });

  it('throws when the result lies beyond the range', () => {
    expect(() => workdays.getWorkday('ref', '2027-12-30', 5)).toThrow(OutOfRangeError);
  });
});
