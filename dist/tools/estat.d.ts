/**
 * MCP Tool definitions for e-Stat (Japanese government statistics) API.
 */
import { z } from "zod";
/**
 * Tool: search_statistics
 * Search Japanese government statistics tables by keyword.
 */
export declare const searchStatisticsTool: {
    name: string;
    description: string;
    schema: z.ZodObject<{
        keyword: z.ZodString;
        limit: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        keyword: string;
        limit: number;
    }, {
        keyword: string;
        limit?: number | undefined;
    }>;
    handler: ({ keyword, limit }: {
        keyword: string;
        limit: number;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};
/**
 * Tool: get_stats_data
 * Retrieve statistical data for a specific table.
 */
export declare const getStatsDataTool: {
    name: string;
    description: string;
    schema: z.ZodObject<{
        statsDataId: z.ZodString;
        limit: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        limit: number;
        statsDataId: string;
    }, {
        statsDataId: string;
        limit?: number | undefined;
    }>;
    handler: ({ statsDataId, limit, }: {
        statsDataId: string;
        limit: number;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};
/**
 * Tool: get_meta_info
 * Get metadata (classifications and table info) for a statistics table.
 */
export declare const getMetaInfoTool: {
    name: string;
    description: string;
    schema: z.ZodObject<{
        statsDataId: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        statsDataId: string;
    }, {
        statsDataId: string;
    }>;
    handler: ({ statsDataId }: {
        statsDataId: string;
    }) => Promise<{
        content: {
            type: "text";
            text: string;
        }[];
    }>;
};
//# sourceMappingURL=estat.d.ts.map