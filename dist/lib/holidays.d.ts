/**
 * Japanese Public Holidays Calculator
 *
 * Implements all Japanese national holidays as defined by the
 * "Act on National Holidays" (国民の祝日に関する法律).
 *
 * Supports:
 * - Fixed-date holidays
 * - Happy Monday system (成人の日, 海の日, スポーツの日, 敬老の日)
 * - Equinox calculations (春分の日, 秋分の日)
 * - Substitute holidays (振替休日)
 * - Sandwich holidays (国民の休日)
 */
export interface Holiday {
    date: string;
    name: string;
    nameEn: string;
}
/**
 * Get all Japanese national holidays for a given year.
 * Includes substitute holidays and sandwich holidays.
 */
export declare function getHolidays(year: number): Holiday[];
/**
 * Check if a given date string (YYYY-MM-DD) is a Japanese public holiday.
 */
export declare function isHoliday(dateStr: string): Holiday | null;
/**
 * Check if a given date is a Japanese business day.
 * A business day is a weekday (Mon-Fri) that is not a public holiday.
 */
export declare function isBusinessDay(dateStr: string): boolean;
/**
 * Get the next business day from a given date.
 * If the given date is a business day, returns the next one (not the same day).
 */
export declare function getNextBusinessDay(dateStr: string): string;
/**
 * Get business days count between two dates (inclusive of start, exclusive of end).
 */
export declare function countBusinessDays(startDate: string, endDate: string): number;
//# sourceMappingURL=holidays.d.ts.map