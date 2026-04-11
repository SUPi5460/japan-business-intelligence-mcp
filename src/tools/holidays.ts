/**
 * MCP Tool definitions for Japanese holidays and business day calculations.
 */
import { z } from "zod";
import {
  getHolidays,
  isHoliday,
  isBusinessDay,
  getNextBusinessDay,
  countBusinessDays,
} from "../lib/holidays.js";

/**
 * Tool: get_holidays
 * Returns all Japanese public holidays for a given year.
 */
export const getHolidaysTool = {
  name: "get_holidays",
  description:
    "Get all Japanese public holidays (国民の祝日) for a given year. " +
    "Includes substitute holidays (振替休日) and citizens' holidays (国民の休日). " +
    "Returns holiday names in both Japanese and English.",
  schema: z.object({
    year: z
      .number()
      .int()
      .min(1949)
      .max(2150)
      .describe("The year to get holidays for (1949-2150)"),
  }),
  handler: async ({ year }: { year: number }) => {
    const holidays = getHolidays(year);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            {
              year,
              count: holidays.length,
              holidays,
            },
            null,
            2,
          ),
        },
      ],
    };
  },
};

/**
 * Tool: is_holiday
 * Check if a specific date is a Japanese public holiday.
 */
export const isHolidayTool = {
  name: "is_holiday",
  description:
    "Check if a specific date is a Japanese public holiday. " +
    "Returns the holiday name if it is, or indicates it is not a holiday.",
  schema: z.object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
      .refine((val) => {
        const d = new Date(val + "T00:00:00");
        if (isNaN(d.getTime())) return false;
        // Check the parsed date matches input (catches 02-30 -> 03-01 rounding)
        const [y, m, day] = val.split("-").map(Number);
        return d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === day;
      }, "Invalid date")
      .describe("The date to check in YYYY-MM-DD format"),
  }),
  handler: async ({ date }: { date: string }) => {
    const holiday = isHoliday(date);
    const result = holiday
      ? {
          date,
          isHoliday: true,
          name: holiday.name,
          nameEn: holiday.nameEn,
        }
      : {
          date,
          isHoliday: false,
        };

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  },
};

/**
 * Tool: is_business_day
 * Check if a specific date is a Japanese business day.
 */
export const isBusinessDayTool = {
  name: "is_business_day",
  description:
    "Check if a specific date is a Japanese business day (営業日). " +
    "A business day is a weekday (Monday-Friday) that is not a public holiday.",
  schema: z.object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
      .refine((val) => {
        const d = new Date(val + "T00:00:00");
        if (isNaN(d.getTime())) return false;
        const [y, m, day] = val.split("-").map(Number);
        return d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === day;
      }, "Invalid date")
      .describe("The date to check in YYYY-MM-DD format"),
  }),
  handler: async ({ date }: { date: string }) => {
    const isBusiness = isBusinessDay(date);
    const holiday = isHoliday(date);
    const d = new Date(date + "T00:00:00");
    const dayOfWeek = d.getDay();
    const dayNames = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    const result: Record<string, unknown> = {
      date,
      isBusinessDay: isBusiness,
      dayOfWeek: dayNames[dayOfWeek],
    };

    if (!isBusiness) {
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        result.reason = "Weekend";
      } else if (holiday) {
        result.reason = `Holiday: ${holiday.name} (${holiday.nameEn})`;
      }
    }

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  },
};

/**
 * Tool: next_business_day
 * Get the next business day after a given date.
 */
export const nextBusinessDayTool = {
  name: "next_business_day",
  description:
    "Get the next Japanese business day after a given date. " +
    "Skips weekends and public holidays.",
  schema: z.object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
      .refine((val) => {
        const d = new Date(val + "T00:00:00");
        if (isNaN(d.getTime())) return false;
        const [y, m, day] = val.split("-").map(Number);
        return d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === day;
      }, "Invalid date")
      .describe("The starting date in YYYY-MM-DD format"),
  }),
  handler: async ({ date }: { date: string }) => {
    const nextDay = getNextBusinessDay(date);

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            {
              fromDate: date,
              nextBusinessDay: nextDay,
            },
            null,
            2,
          ),
        },
      ],
    };
  },
};

/**
 * Tool: count_business_days
 * Count business days between two dates.
 */
export const countBusinessDaysTool = {
  name: "count_business_days",
  description:
    "Count the number of Japanese business days between two dates. " +
    "Start date is inclusive, end date is exclusive. " +
    "Excludes weekends and public holidays.",
  schema: z.object({
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
      .refine((val) => {
        const d = new Date(val + "T00:00:00");
        if (isNaN(d.getTime())) return false;
        const [y, m, day] = val.split("-").map(Number);
        return d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === day;
      }, "Invalid date")
      .describe("Start date (inclusive) in YYYY-MM-DD format"),
    endDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
      .refine((val) => {
        const d = new Date(val + "T00:00:00");
        if (isNaN(d.getTime())) return false;
        const [y, m, day] = val.split("-").map(Number);
        return d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === day;
      }, "Invalid date")
      .describe("End date (exclusive) in YYYY-MM-DD format"),
  }),
  handler: async ({
    startDate,
    endDate,
  }: {
    startDate: string;
    endDate: string;
  }) => {
    const count = countBusinessDays(startDate, endDate);

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            {
              startDate,
              endDate,
              businessDays: count,
            },
            null,
            2,
          ),
        },
      ],
    };
  },
};
