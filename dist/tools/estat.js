/**
 * MCP Tool definitions for e-Stat (Japanese government statistics) API.
 */
import { z } from "zod";
import { EStatClient } from "../lib/estat.js";
/**
 * Create an EStatClient from environment variable.
 * Throws a descriptive error if the API key is not set.
 */
function createClient() {
    const appId = process.env.ESTAT_APP_ID;
    if (!appId) {
        throw new Error("ESTAT_APP_ID environment variable is required. " +
            "Get your free API key at: https://www.e-stat.go.jp/api/");
    }
    return new EStatClient(appId);
}
/**
 * Tool: search_statistics
 * Search Japanese government statistics tables by keyword.
 */
export const searchStatisticsTool = {
    name: "search_statistics",
    description: "Search Japanese government statistics (e-Stat) by keyword. " +
        "Returns a list of statistics tables matching the query. " +
        "Use the table ID with get_stats_data to retrieve actual data.",
    schema: z.object({
        keyword: z
            .string()
            .describe("Search keyword (Japanese or English) for statistics tables"),
        limit: z
            .number()
            .int()
            .min(1)
            .max(100)
            .default(10)
            .describe("Maximum number of results to return (1-100, default 10)"),
    }),
    handler: async ({ keyword, limit }) => {
        const client = createClient();
        const result = await client.searchStatistics(keyword, { limit });
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        keyword,
                        totalCount: result.totalCount,
                        returnedCount: result.tables.length,
                        tables: result.tables,
                        hint: "Use get_stats_data with a table ID to retrieve the actual statistical data.",
                    }, null, 2),
                },
            ],
        };
    },
};
/**
 * Tool: get_stats_data
 * Retrieve statistical data for a specific table.
 */
export const getStatsDataTool = {
    name: "get_stats_data",
    description: "Get statistical data from a specific e-Stat table by its ID. " +
        "Returns the table info, classification metadata, and data values. " +
        "Use search_statistics first to find table IDs.",
    schema: z.object({
        statsDataId: z
            .string()
            .describe("The statistics table ID (obtained from search_statistics)"),
        limit: z
            .number()
            .int()
            .min(1)
            .max(1000)
            .default(100)
            .describe("Maximum number of data rows to return (1-1000, default 100)"),
    }),
    handler: async ({ statsDataId, limit, }) => {
        const client = createClient();
        const result = await client.getStatsData(statsDataId, { limit });
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        statsDataId,
                        tableInfo: result.tableInfo,
                        classInfo: result.classInfo,
                        totalCount: result.totalCount,
                        returnedCount: result.data.length,
                        data: result.data,
                    }, null, 2),
                },
            ],
        };
    },
};
/**
 * Tool: get_meta_info
 * Get metadata (classifications and table info) for a statistics table.
 */
export const getMetaInfoTool = {
    name: "get_meta_info",
    description: "Get metadata for an e-Stat statistics table. " +
        "Returns table information and classification definitions (dimensions, categories). " +
        "Useful for understanding the structure of a dataset before fetching data.",
    schema: z.object({
        statsDataId: z
            .string()
            .describe("The statistics table ID (obtained from search_statistics)"),
    }),
    handler: async ({ statsDataId }) => {
        const client = createClient();
        const result = await client.getMetaInfo(statsDataId);
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        statsDataId,
                        tableInfo: result.tableInfo,
                        classInfo: result.classInfo,
                    }, null, 2),
                },
            ],
        };
    },
};
//# sourceMappingURL=estat.js.map