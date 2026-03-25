/**
 * Statistics Dashboard API client.
 *
 * The Statistics Dashboard (https://dashboard.e-stat.go.jp) provides access
 * to ~6,000 Japanese statistical indicators with NO authentication required.
 */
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
}
/** Options for getRegions. */
export interface GetRegionsOptions {
    lang?: "JP" | "EN";
}
/**
 * Client for the Statistics Dashboard API.
 * No API key or authentication is needed.
 */
export declare class DashboardClient {
    private fetchJson;
    /**
     * Get available statistical indicators.
     * If keyword is provided, results are filtered client-side.
     */
    getIndicators(options?: GetIndicatorsOptions): Promise<Indicator[]>;
    /**
     * Get data for a specific indicator.
     */
    getData(indicatorCode: string, options?: GetDataOptions): Promise<{
        data: unknown[];
        totalCount: number;
    }>;
    /**
     * Get region information.
     */
    getRegions(options?: GetRegionsOptions): Promise<unknown[]>;
}
//# sourceMappingURL=dashboard.d.ts.map