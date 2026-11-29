// date-easter ships typings, but its package.json "exports" does not expose
// them, so NodeNext resolution cannot find them. Declare what we use here.
declare module 'date-easter' {
  export interface EasterDate {
    readonly year: number;
    /** 1-12, not zero based */
    readonly month: number;
    readonly day: number;
  }

  export function easter(year: number): EasterDate;
}
