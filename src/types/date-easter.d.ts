// date-easter ships typings, but its package.json "exports" does not expose
// them, so NodeNext resolution cannot find them. Declare what we use here.
declare module 'date-easter' {
  export interface EasterDate {
    readonly year: number;
    readonly month: number;
    readonly day: number;
    /** yyyy-MM-dd */
    toString(): string;
  }

  export function easter(year: number): EasterDate;
}
