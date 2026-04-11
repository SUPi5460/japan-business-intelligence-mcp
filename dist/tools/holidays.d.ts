/**
 * MCP Tool definitions for Japanese holidays and business day calculations.
 */
import { z } from "zod";
/**
 * Tool: get_holidays
 * Returns all Japanese public holidays for a given year.
 */
export declare const getHolidaysTool: {
    name: string;
    description: string;
    schema: z.ZodObject<{
        year: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        year: number;
    }, {
        year: number;
    }>;
    handler: ({ year }: {
        year: number;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};
/**
 * Tool: is_holiday
 * Check if a specific date is a Japanese public holiday.
 */
export declare const isHolidayTool: {
    name: string;
    description: string;
    schema: z.ZodObject<{
        date: z.ZodEffects<z.ZodString, string, string>;
    }, "strip", z.ZodTypeAny, {
        date: string;
    }, {
        date: string;
    }>;
    handler: ({ date }: {
        date: string;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};
/**
 * Tool: is_business_day
 * Check if a specific date is a Japanese business day.
 */
export declare const isBusinessDayTool: {
    name: string;
    description: string;
    schema: z.ZodObject<{
        date: z.ZodEffects<z.ZodString, string, string>;
    }, "strip", z.ZodTypeAny, {
        date: string;
    }, {
        date: string;
    }>;
    handler: ({ date }: {
        date: string;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};
/**
 * Tool: next_business_day
 * Get the next business day after a given date.
 */
export declare const nextBusinessDayTool: {
    name: string;
    description: string;
    schema: z.ZodObject<{
        date: z.ZodEffects<z.ZodString, string, string>;
    }, "strip", z.ZodTypeAny, {
        date: string;
    }, {
        date: string;
    }>;
    handler: ({ date }: {
        date: string;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};
/**
 * Tool: count_business_days
 * Count business days between two dates.
 */
export declare const countBusinessDaysTool: {
    name: string;
    description: string;
    schema: z.ZodObject<{
        startDate: z.ZodEffects<z.ZodString, string, string>;
        endDate: z.ZodEffects<z.ZodString, string, string>;
    }, "strip", z.ZodTypeAny, {
        startDate: string;
        endDate: string;
    }, {
        startDate: string;
        endDate: string;
    }>;
    handler: ({ startDate, endDate, }: {
        startDate: string;
        endDate: string;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};
//# sourceMappingURL=holidays.d.ts.map