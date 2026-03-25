/**
 * MCP Tool definitions for Statistics Dashboard API.
 *
 * The Statistics Dashboard provides ~6,000 Japanese statistical indicators
 * with NO API key required — instant access.
 */
import { z } from "zod";
/**
 * Tool: search_indicators
 * Search ~6,000 Japanese statistical indicators. NO API key required.
 */
export declare const searchIndicatorsTool: {
    name: string;
    description: string;
    schema: z.ZodObject<{
        keyword: z.ZodString;
        lang: z.ZodDefault<z.ZodEnum<["JP", "EN"]>>;
    }, "strip", z.ZodTypeAny, {
        keyword: string;
        lang: "JP" | "EN";
    }, {
        keyword: string;
        lang?: "JP" | "EN" | undefined;
    }>;
    handler: ({ keyword, lang }: {
        keyword: string;
        lang: "JP" | "EN";
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};
/**
 * Tool: get_indicator_data
 * Get actual data values for a statistical indicator.
 */
export declare const getIndicatorDataTool: {
    name: string;
    description: string;
    schema: z.ZodObject<{
        indicatorCode: z.ZodString;
        regionCode: z.ZodOptional<z.ZodString>;
        timePeriodFrom: z.ZodOptional<z.ZodString>;
        timePeriodTo: z.ZodOptional<z.ZodString>;
        lang: z.ZodDefault<z.ZodEnum<["JP", "EN"]>>;
    }, "strip", z.ZodTypeAny, {
        lang: "JP" | "EN";
        indicatorCode: string;
        regionCode?: string | undefined;
        timePeriodFrom?: string | undefined;
        timePeriodTo?: string | undefined;
    }, {
        indicatorCode: string;
        regionCode?: string | undefined;
        timePeriodFrom?: string | undefined;
        timePeriodTo?: string | undefined;
        lang?: "JP" | "EN" | undefined;
    }>;
    handler: ({ indicatorCode, regionCode, timePeriodFrom, timePeriodTo, lang, }: {
        indicatorCode: string;
        regionCode?: string;
        timePeriodFrom?: string;
        timePeriodTo?: string;
        lang: "JP" | "EN";
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};
/**
 * Tool: get_regions
 * Get the list of available regions for indicator data.
 */
export declare const getRegionsTool: {
    name: string;
    description: string;
    schema: z.ZodObject<{
        lang: z.ZodDefault<z.ZodEnum<["JP", "EN"]>>;
    }, "strip", z.ZodTypeAny, {
        lang: "JP" | "EN";
    }, {
        lang?: "JP" | "EN" | undefined;
    }>;
    handler: ({ lang }: {
        lang: "JP" | "EN";
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};
//# sourceMappingURL=dashboard.d.ts.map