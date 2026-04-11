/**
 * MCP Tool definitions for Statistics Dashboard API.
 *
 * The Statistics Dashboard provides ~6,000 Japanese statistical indicators
 * with NO API key required — instant access.
 */
import { z } from "zod";
import { DashboardClient } from "../lib/dashboard.js";

const langEnum = z
  .enum(["JP", "EN"])
  .default("JP")
  .describe("Language for results (JP or EN)");

/**
 * Tool: search_indicators
 * Search ~6,000 Japanese statistical indicators. NO API key required.
 */
export const searchIndicatorsTool = {
  name: "search_indicators",
  description:
    "Search Japanese statistical indicators from the Statistics Dashboard (統計ダッシュボード). " +
    "NO API key required — instant access to ~6,000 indicators covering population, economy, " +
    "industry, labor, prices, and more. Returns matching indicators with codes for use with get_indicator_data.",
  schema: z.object({
    keyword: z
      .string()
      .describe(
        "Search keyword to filter indicators (e.g. '人口', 'GDP', '物価')",
      ),
    lang: langEnum,
  }),
  handler: async ({ keyword, lang }: { keyword: string; lang: "JP" | "EN" }) => {
    const client = new DashboardClient();
    const indicators = await client.getIndicators({ keyword, lang });
    const limited = indicators.slice(0, 50);
    const hasMore = indicators.length > 50;

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            {
              totalMatches: indicators.length,
              showing: limited.length,
              indicators: limited,
              ...(hasMore
                ? {
                    hint: `Showing first 50 of ${indicators.length} results. Use a more specific keyword to narrow down.`,
                  }
                : {}),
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
 * Tool: get_indicator_data
 * Get actual data values for a statistical indicator.
 */
export const getIndicatorDataTool = {
  name: "get_indicator_data",
  description:
    "Get data values for a Japanese statistical indicator from the Statistics Dashboard. " +
    "NO API key required. Use search_indicators first to find the indicator code. " +
    "Supports filtering by region and time period.",
  schema: z.object({
    indicatorCode: z
      .string()
      .describe("The indicator code (from search_indicators results)"),
    regionCode: z
      .string()
      .optional()
      .describe("Region code to filter by (from get_regions results)"),
    timePeriodFrom: z
      .string()
      .optional()
      .describe("Start of time period (e.g. '2020')"),
    timePeriodTo: z
      .string()
      .optional()
      .describe("End of time period (e.g. '2024')"),
    maxResults: z
      .number()
      .int()
      .min(1)
      .max(10000)
      .default(1000)
      .describe("Maximum number of results to return (default 1000, max 10000)"),
    lang: langEnum,
  }),
  handler: async ({
    indicatorCode,
    regionCode,
    timePeriodFrom,
    timePeriodTo,
    maxResults,
    lang,
  }: {
    indicatorCode: string;
    regionCode?: string;
    timePeriodFrom?: string;
    timePeriodTo?: string;
    maxResults: number;
    lang: "JP" | "EN";
  }) => {
    const client = new DashboardClient();
    const result = await client.getData(indicatorCode, {
      regionCode,
      timePeriodFrom,
      timePeriodTo,
      maxResults,
      lang,
    });

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            {
              indicatorCode,
              totalCount: result.totalCount,
              showing: result.data.length,
              truncated: result.truncated,
              data: result.data,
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
 * Tool: get_regions
 * Get the list of available regions for indicator data.
 */
export const getRegionsTool = {
  name: "get_regions",
  description:
    "Get available Japanese regions (都道府県・市区町村) from the Statistics Dashboard. " +
    "NO API key required. Returns region codes and names for use with get_indicator_data.",
  schema: z.object({
    lang: langEnum,
  }),
  handler: async ({ lang }: { lang: "JP" | "EN" }) => {
    const client = new DashboardClient();
    const regions = await client.getRegions({ lang });

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            {
              totalRegions: regions.length,
              regions,
            },
            null,
            2,
          ),
        },
      ],
    };
  },
};
