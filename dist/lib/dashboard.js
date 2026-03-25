/**
 * Statistics Dashboard API client.
 *
 * The Statistics Dashboard (https://dashboard.e-stat.go.jp) provides access
 * to ~6,000 Japanese statistical indicators with NO authentication required.
 */
const BASE_URL = "https://dashboard.e-stat.go.jp/api/1.0/Json";
const TIMEOUT_MS = 30_000;
/**
 * Client for the Statistics Dashboard API.
 * No API key or authentication is needed.
 */
export class DashboardClient {
    async fetchJson(url) {
        const response = await fetch(url, {
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!response.ok) {
            throw new Error(`Dashboard API error: ${response.status} ${response.statusText}`);
        }
        return response.json();
    }
    /**
     * Get available statistical indicators.
     * If keyword is provided, results are filtered client-side.
     */
    async getIndicators(options) {
        const lang = options?.lang ?? "JP";
        const url = `${BASE_URL}/getIndicatorInfo?Lang=${lang}`;
        const json = (await this.fetchJson(url));
        const result = json.GET_INDICATOR_INFO;
        if (!result) {
            throw new Error("Unexpected Dashboard API response structure");
        }
        if (result.RESULT?.STATUS !== 0) {
            throw new Error(`Dashboard API error: ${result.RESULT?.ERROR_MSG ?? "Unknown error"} (status: ${result.RESULT?.STATUS})`);
        }
        const items = result.INDICATOR_INFO ?? [];
        let indicators = items.map((item) => ({
            indicatorCode: item.INDICATOR_CODE ?? "",
            indicatorName: item.INDICATOR_NAME ?? "",
            statisticsName: item.STATISTICS_NAME ?? "",
            cycle: item.CYCLE ?? "",
            regionType: item.REGION_TYPE ?? "",
        }));
        if (options?.keyword) {
            const kw = options.keyword.toLowerCase();
            indicators = indicators.filter((ind) => ind.indicatorName.toLowerCase().includes(kw) ||
                ind.statisticsName.toLowerCase().includes(kw) ||
                ind.indicatorCode.toLowerCase().includes(kw));
        }
        return indicators;
    }
    /**
     * Get data for a specific indicator.
     */
    async getData(indicatorCode, options) {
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
        const json = (await this.fetchJson(url));
        const result = json.GET_DATA;
        if (!result) {
            throw new Error("Unexpected Dashboard API response structure");
        }
        if (result.RESULT?.STATUS !== 0) {
            throw new Error(`Dashboard API error: ${result.RESULT?.ERROR_MSG ?? "Unknown error"} (status: ${result.RESULT?.STATUS})`);
        }
        const data = result.DATA_INF?.DATA_OBJ ?? [];
        return { data, totalCount: data.length };
    }
    /**
     * Get region information.
     */
    async getRegions(options) {
        const lang = options?.lang ?? "JP";
        const url = `${BASE_URL}/getRegionInfo?Lang=${lang}`;
        const json = (await this.fetchJson(url));
        const result = json.GET_REGION_INFO;
        if (!result) {
            throw new Error("Unexpected Dashboard API response structure");
        }
        if (result.RESULT?.STATUS !== 0) {
            throw new Error(`Dashboard API error: ${result.RESULT?.ERROR_MSG ?? "Unknown error"} (status: ${result.RESULT?.STATUS})`);
        }
        return result.REGION_INFO ?? [];
    }
}
//# sourceMappingURL=dashboard.js.map