/**
 * e-Stat API 3.0 Client
 *
 * Provides access to Japanese government statistics via the e-Stat API.
 * API documentation: https://www.e-stat.go.jp/api/api-info/e-stat-manual3-0
 */

const BASE_URL = "https://api.e-stat.go.jp/rest/3.0/app/json";
const REQUEST_TIMEOUT_MS = 30000;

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
  code: Array<{ code: string; name: string; level: string }>;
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
 * Ensures a value is always an array.
 * e-Stat API returns a single object when there is only one result,
 * and an array when there are multiple results.
 */
function ensureArray<T>(value: T | T[] | undefined | null): T[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

/**
 * Client for the e-Stat API 3.0.
 */
export class EStatClient {
  private readonly appId: string;

  constructor(appId: string) {
    if (!appId || appId.trim() === "") {
      throw new Error(
        "appId is required. Get your free API key at: https://www.e-stat.go.jp/api/",
      );
    }
    this.appId = appId.trim();
  }

  /**
   * Search for statistics tables by keyword.
   */
  async searchStatistics(
    keyword: string,
    options?: { limit?: number; startPosition?: number },
  ): Promise<SearchResult> {
    const params = new URLSearchParams({
      appId: this.appId,
      searchWord: keyword,
    });
    if (options?.limit != null) {
      params.set("limit", String(options.limit));
    }
    if (options?.startPosition != null) {
      params.set("startPosition", String(options.startPosition));
    }

    const url = `${BASE_URL}/getStatsList?${params.toString()}`;
    const json = await this.fetchJson(url);

    const result = json.GET_STATS_LIST?.RESULT;
    this.checkApiStatus(result, "getStatsList");

    const dataListInf = json.GET_STATS_LIST?.DATALIST_INF;
    const rawTables = ensureArray(dataListInf?.TABLE_INF);
    const totalCount = Number(dataListInf?.NUMBER ?? rawTables.length);

    const tables: StatisticsTable[] = rawTables.map(
      (t: Record<string, unknown>) => ({
        id: String(t["@id"] ?? ""),
        statName: this.extractNestedString(t.STAT_NAME),
        title: this.extractNestedString(t.TITLE),
        surveyDate: String(t.SURVEY_DATE ?? ""),
        updatedDate: String(t.UPDATED_DATE ?? ""),
      }),
    );

    return { tables, totalCount };
  }

  /**
   * Get statistical data for a given table ID.
   */
  async getStatsData(
    statsDataId: string,
    options?: { limit?: number; startPosition?: number },
  ): Promise<StatsDataResult> {
    const params = new URLSearchParams({
      appId: this.appId,
      statsDataId,
    });
    if (options?.limit != null) {
      params.set("limit", String(options.limit));
    }
    if (options?.startPosition != null) {
      params.set("startPosition", String(options.startPosition));
    }

    const url = `${BASE_URL}/getStatsData?${params.toString()}`;
    const json = await this.fetchJson(url);

    const result = json.GET_STATS_DATA?.RESULT;
    this.checkApiStatus(result, "getStatsData");

    const statData = json.GET_STATS_DATA?.STATISTICAL_DATA;
    const tableInfo = (statData?.TABLE_INF ?? {}) as Record<string, unknown>;

    const rawClassObj = ensureArray(statData?.CLASS_INF?.CLASS_OBJ);
    const classInfo = this.parseClassObjects(rawClassObj);

    const rawValues = ensureArray(statData?.DATA_INF?.VALUE);
    const data = this.parseDataValues(rawValues);

    const totalCount = Number(
      statData?.DATA_INF?.RESULT_INF?.TOTAL_NUMBER ?? rawValues.length,
    );

    return { tableInfo, classInfo, data, totalCount };
  }

  /**
   * Get metadata (table info + class info) for a given table ID.
   */
  async getMetaInfo(statsDataId: string): Promise<MetaInfoResult> {
    const params = new URLSearchParams({
      appId: this.appId,
      statsDataId,
    });

    const url = `${BASE_URL}/getMetaInfo?${params.toString()}`;
    const json = await this.fetchJson(url);

    const result = json.GET_META_INFO?.RESULT;
    this.checkApiStatus(result, "getMetaInfo");

    const metadataInf = json.GET_META_INFO?.METADATA_INF;
    const tableInfo = (metadataInf?.TABLE_INF ?? {}) as Record<string, unknown>;

    const rawClassObj = ensureArray(metadataInf?.CLASS_INF?.CLASS_OBJ);
    const classInfo = this.parseClassObjects(rawClassObj);

    return { tableInfo, classInfo };
  }

  /**
   * Fetch JSON from a URL with timeout.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async fetchJson(url: string): Promise<Record<string, any>> {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(
        `e-Stat API HTTP error: ${response.status} ${response.statusText}`,
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (await response.json()) as Record<string, any>;
  }

  /**
   * Check the API result status. STATUS 0 means success.
   */
  private checkApiStatus(
    result: Record<string, unknown> | undefined,
    endpoint: string,
  ): void {
    if (!result) {
      throw new Error(`e-Stat API ${endpoint}: No result in response`);
    }
    const status = Number(result.STATUS);
    if (status !== 0) {
      const message = String(result.ERROR_MSG ?? "Unknown error");
      throw new Error(
        `e-Stat API ${endpoint} error (status ${status}): ${message}`,
      );
    }
  }

  /**
   * Extract a string from a value that may be a string or an object with `$` property.
   * e-Stat API sometimes returns { $: "text", @code: "..." } or just "text".
   */
  private extractNestedString(value: unknown): string {
    if (value == null) return "";
    if (typeof value === "string") return value;
    if (typeof value === "object" && "$" in (value as Record<string, unknown>)) {
      return String((value as Record<string, unknown>)["$"]);
    }
    return String(value);
  }

  /**
   * Parse raw CLASS_OBJ array into ClassObject[].
   */
  private parseClassObjects(
    rawClassObjs: Record<string, unknown>[],
  ): ClassObject[] {
    return rawClassObjs.map((obj) => {
      const rawCodes = ensureArray(obj.CLASS as Record<string, unknown>[]);
      return {
        id: String(obj["@id"] ?? ""),
        name: String(obj["@name"] ?? ""),
        code: rawCodes.map((c) => ({
          code: String(c["@code"] ?? ""),
          name: String(c["@name"] ?? ""),
          level: String(c["@level"] ?? ""),
        })),
      };
    });
  }

  /**
   * Parse raw VALUE array into DataValue[].
   */
  private parseDataValues(rawValues: Record<string, unknown>[]): DataValue[] {
    return rawValues.map((v) => {
      const value = String(v["$"] ?? "");
      const annotations: Record<string, string> = {};
      for (const [key, val] of Object.entries(v)) {
        if (key !== "$") {
          annotations[key] = String(val);
        }
      }
      return { value, annotations };
    });
  }
}
