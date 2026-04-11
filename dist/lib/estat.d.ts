/**
 * e-Stat API 3.0 Client
 *
 * Provides access to Japanese government statistics via the e-Stat API.
 * API documentation: https://www.e-stat.go.jp/api/api-info/e-stat-manual3-0
 */
/** A statistics table returned from the search endpoint. */
export interface StatisticsTable {
    id: string;
    statName: string;
    title: string;
    surveyDate: string;
    updatedDate: string;
}
/** Classification object from e-Stat API. */
export interface ClassObject {
    id: string;
    name: string;
    code: Array<{
        code: string;
        name: string;
        level: string;
    }>;
}
/** A single data value row from e-Stat API. */
export interface DataValue {
    value: string;
    annotations: Record<string, string>;
}
/** Result from searchStatistics. */
export interface SearchResult {
    tables: StatisticsTable[];
    totalCount: number;
}
/** Result from getStatsData. */
export interface StatsDataResult {
    tableInfo: Record<string, unknown>;
    classInfo: ClassObject[];
    data: DataValue[];
    totalCount: number;
}
/** Result from getMetaInfo. */
export interface MetaInfoResult {
    tableInfo: Record<string, unknown>;
    classInfo: ClassObject[];
}
/**
 * Client for the e-Stat API 3.0.
 */
export declare class EStatClient {
    private readonly appId;
    constructor(appId: string);
    /**
     * Search for statistics tables by keyword.
     */
    searchStatistics(keyword: string, options?: {
        limit?: number;
        startPosition?: number;
    }): Promise<SearchResult>;
    /**
     * Get statistical data for a given table ID.
     */
    getStatsData(statsDataId: string, options?: {
        limit?: number;
        startPosition?: number;
    }): Promise<StatsDataResult>;
    /**
     * Get metadata (table info + class info) for a given table ID.
     */
    getMetaInfo(statsDataId: string): Promise<MetaInfoResult>;
    /**
     * Fetch JSON from a URL with timeout.
     */
    private fetchJson;
    /**
     * Check the API result status. STATUS 0 means success.
     */
    private checkApiStatus;
    /**
     * Extract a string from a value that may be a string or an object with `$` property.
     * e-Stat API sometimes returns { $: "text", @code: "..." } or just "text".
     */
    private extractNestedString;
    /**
     * Parse raw CLASS_OBJ array into ClassObject[].
     */
    private parseClassObjects;
    /**
     * Parse raw VALUE array into DataValue[].
     */
    private parseDataValues;
}
//# sourceMappingURL=estat.d.ts.map