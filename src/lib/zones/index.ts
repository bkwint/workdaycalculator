import type { HolidayCalculator } from './common.js';
import nl, { holidays as nlHolidays } from './nl.js';
import be, { holidays as beHolidays } from './be.js';

interface ZoneDefinition {
  readonly holidayNames: readonly string[];
  readonly calculate: HolidayCalculator;
}

/**
 * All supported zones. Adding a zone here makes it available everywhere:
 * the Zone type, config validation and the holidays endpoint.
 */
export const zones = {
  nl: { holidayNames: nlHolidays, calculate: nl },
  be: { holidayNames: beHolidays, calculate: be },
} as const satisfies Record<string, ZoneDefinition>;

export type Zone = keyof typeof zones;

export const isZone = (value: string): value is Zone => Object.hasOwn(zones, value);

export const zoneNames: readonly Zone[] = Object.keys(zones).filter(isZone);
