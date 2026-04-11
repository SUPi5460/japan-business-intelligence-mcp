/**
 * Statistics Dashboard API client.
 *
 * The Statistics Dashboard (https://dashboard.e-stat.go.jp) provides access
 * to ~6,000 Japanese statistical indicators with NO authentication required.
 */

const BASE_URL = "https://dashboard.e-stat.go.jp/api/1.0/Json";
const TIMEOUT_MS = 30_000;

/** A statistical indicator returned by getIndicatorInfo. */
export interface Indicator {
  indicatorCode: string;
  indicatorName: string;
  statisticsName: string;
  cycle: string;
  regionType: string;
}

/** Options for getIndicators. */
export interface GetIndicatorsOptions {
  lang?: "JP" | "EN";
  keyword?: string;
}

/** Options for getData. */
export interface GetDataOptions {
  regionCode?: string;
  timePeriodFrom?: string;
  timePeriodTo?: string;
  lang?: "JP" | "EN";
  maxResults?: number;
}

/** Options for getRegions. */
export interface GetRegionsOptions {
  lang?: "JP" | "EN";
  maxResults?: number;
}

/**
 * Client for the Statistics Dashboard API.
 * No API key or authentication is needed.
 */
export class DashboardClient {
  private async fetchJson(url: string): Promise<unknown> {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(
        `Dashboard API error: ${response.status} ${response.statusText}`,
      );
    }
    return response.json();
  }

  /**
   * Get available statistical indicators.
   * If keyword is provided, results are filtered client-side.
   */
  async getIndicators(options?: GetIndicatorsOptions): Promise<Indicator[]> {
    const lang = options?.lang ?? "JP";
    const url = `${BASE_URL}/getIndicatorInfo?Lang=${lang}`;

    const json = (await this.fetchJson(url)) as {
      GET_INDICATOR_INFO?: {
        RESULT?: { STATUS?: number; ERROR_MSG?: string };
        INDICATOR_INFO?: Array<{
          INDICATOR_CODE?: string;
          INDICATOR_NAME?: string;
          STATISTICS_NAME?: string;
          CYCLE?: string;
          REGION_TYPE?: string;
        }>;
      };
    };

    const result = json.GET_INDICATOR_INFO;
    if (!result) {
      throw new Error("Unexpected Dashboard API response structure");
    }
    if (result.RESULT?.STATUS !== 0) {
      throw new Error(
        `Dashboard API error: ${result.RESULT?.ERROR_MSG ?? "Unknown error"} (status: ${result.RESULT?.STATUS})`,
      );
    }

    const items = result.INDICATOR_INFO ?? [];
    let indicators: Indicator[] = items.map((item) => ({
      indicatorCode: item.INDICATOR_CODE ?? "",
      indicatorName: item.INDICATOR_NAME ?? "",
      statisticsName: item.STATISTICS_NAME ?? "",
      cycle: item.CYCLE ?? "",
      regionType: item.REGION_TYPE ?? "",
    }));

    if (options?.keyword) {
      const kw = options.keyword.toLowerCase();
      indicators = indicators.filter(
        (ind) =>
          ind.indicatorName.toLowerCase().includes(kw) ||
          ind.statisticsName.toLowerCase().includes(kw) ||
          ind.indicatorCode.toLowerCase().includes(kw),
      );
    }

    return indicators;
  }

  /**
   * Get data for a specific indicator.
   */
  async getData(
    indicatorCode: string,
    options?: GetDataOptions,
  ): Promise<{ data: unknown[]; totalCount: number; truncated: boolean }> {
    const lang = options?.lang ?? "JP";
    const params = new URLSearchParams({
      IndicatorCode: indicatorCode,
      Lang: lang,
    });
    if (options?.regionCode) {
      params.set("RegionCode", options.regionCode);
    }
    if (options?.timePeriodFrom) {
      params.set("TimePeriodFrom", options.timePeriodFrom);
    }
    if (options?.timePeriodTo) {
      params.set("TimePeriodTo", options.timePeriodTo);
    }

    const url = `${BASE_URL}/getData?${params.toString()}`;

    const json = (await this.fetchJson(url)) as {
      GET_DATA?: {
        RESULT?: { STATUS?: number; ERROR_MSG?: string };
        DATA_INF?: {
          DATA_OBJ?: unknown[];
        };
      };
    };

    const result = json.GET_DATA;
    if (!result) {
      throw new Error("Unexpected Dashboard API response structure");
    }
    if (result.RESULT?.STATUS !== 0) {
      throw new Error(
        `Dashboard API error: ${result.RESULT?.ERROR_MSG ?? "Unknown error"} (status: ${result.RESULT?.STATUS})`,
      );
    }

    const allData = result.DATA_INF?.DATA_OBJ ?? [];
    const maxResults = options?.maxResults ?? 1000;
    const truncated = allData.length > maxResults;
    const data = truncated ? allData.slice(0, maxResults) : allData;
    return { data, totalCount: allData.length, truncated };
  }

  /**
   * Get region information.
   */
  async getRegions(options?: GetRegionsOptions): Promise<unknown[]> {
    const lang = options?.lang ?? "JP";
    const url = `${BASE_URL}/getRegionInfo?Lang=${lang}`;

    const json = (await this.fetchJson(url)) as {
      GET_REGION_INFO?: {
        RESULT?: { STATUS?: number; ERROR_MSG?: string };
        REGION_INFO?: unknown[];
      };
    };

    const result = json.GET_REGION_INFO;
    if (!result) {
      throw new Error("Unexpected Dashboard API response structure");
    }
    if (result.RESULT?.STATUS !== 0) {
      throw new Error(
        `Dashboard API error: ${result.RESULT?.ERROR_MSG ?? "Unknown error"} (status: ${result.RESULT?.STATUS})`,
      );
    }

    const allRegions = result.REGION_INFO ?? [];
    const maxResults = options?.maxResults ?? 1000;
    return allRegions.length > maxResults
      ? allRegions.slice(0, maxResults)
      : allRegions;
  }
}
