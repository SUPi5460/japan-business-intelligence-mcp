import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { EStatClient } from "../../src/lib/estat.js";

describe("EStatClient", () => {
  const MOCK_APP_ID = "test-app-id-12345";

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function mockFetchResponse(body: unknown, status = 200): void {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: status >= 200 && status < 300,
      status,
      statusText: status === 200 ? "OK" : "Error",
      json: async () => body,
    });
  }

  describe("constructor", () => {
    it("throws if appId is empty string", () => {
      expect(() => new EStatClient("")).toThrow("appId is required");
    });

    it("throws if appId is whitespace only", () => {
      expect(() => new EStatClient("   ")).toThrow("appId is required");
    });

    it("creates client with valid appId", () => {
      expect(() => new EStatClient(MOCK_APP_ID)).not.toThrow();
    });
  });

  describe("searchStatistics", () => {
    it("calls correct URL with appId and keyword", async () => {
      mockFetchResponse({
        GET_STATS_LIST: {
          RESULT: { STATUS: 0 },
          DATALIST_INF: {
            TABLE_INF: [
              {
                "@id": "0003000001",
                STAT_NAME: { $: "人口推計" },
                TITLE: { $: "人口推計 年次" },
                SURVEY_DATE: "2020",
                UPDATED_DATE: "2021-01-01",
              },
            ],
            NUMBER: 1,
          },
        },
      });

      const client = new EStatClient(MOCK_APP_ID);
      const result = await client.searchStatistics("人口", { limit: 5 });

      expect(fetch).toHaveBeenCalledOnce();
      const calledUrl = (fetch as ReturnType<typeof vi.fn>).mock.calls[0][0] as string;
      expect(calledUrl).toContain("getStatsList");
      expect(calledUrl).toContain(`appId=${MOCK_APP_ID}`);
      expect(calledUrl).toContain("searchWord=");
      expect(calledUrl).toContain("limit=5");

      expect(result.totalCount).toBe(1);
      expect(result.tables).toHaveLength(1);
      expect(result.tables[0].id).toBe("0003000001");
      expect(result.tables[0].statName).toBe("人口推計");
      expect(result.tables[0].title).toBe("人口推計 年次");
    });

    it("handles single object (non-array) TABLE_INF", async () => {
      mockFetchResponse({
        GET_STATS_LIST: {
          RESULT: { STATUS: 0 },
          DATALIST_INF: {
            TABLE_INF: {
              "@id": "0003000001",
              STAT_NAME: "テスト統計",
              TITLE: "テストタイトル",
              SURVEY_DATE: "2020",
              UPDATED_DATE: "2021-01-01",
            },
            NUMBER: 1,
          },
        },
      });

      const client = new EStatClient(MOCK_APP_ID);
      const result = await client.searchStatistics("テスト");

      expect(result.tables).toHaveLength(1);
      expect(result.tables[0].statName).toBe("テスト統計");
    });

    it("handles TITLE as plain string", async () => {
      mockFetchResponse({
        GET_STATS_LIST: {
          RESULT: { STATUS: 0 },
          DATALIST_INF: {
            TABLE_INF: [
              {
                "@id": "001",
                STAT_NAME: { $: "統計名" },
                TITLE: "タイトル文字列",
                SURVEY_DATE: "2020",
                UPDATED_DATE: "2021-01-01",
              },
            ],
            NUMBER: 1,
          },
        },
      });

      const client = new EStatClient(MOCK_APP_ID);
      const result = await client.searchStatistics("テスト");
      expect(result.tables[0].title).toBe("タイトル文字列");
    });

    it("throws on API error status", async () => {
      mockFetchResponse({
        GET_STATS_LIST: {
          RESULT: { STATUS: 1, ERROR_MSG: "パラメータエラー" },
        },
      });

      const client = new EStatClient(MOCK_APP_ID);
      await expect(client.searchStatistics("test")).rejects.toThrow(
        "e-Stat API getStatsList error (status 1): パラメータエラー",
      );
    });
  });

  describe("getStatsData", () => {
    it("calls correct URL with statsDataId", async () => {
      mockFetchResponse({
        GET_STATS_DATA: {
          RESULT: { STATUS: 0 },
          STATISTICAL_DATA: {
            TABLE_INF: { "@id": "0003000001" },
            CLASS_INF: {
              CLASS_OBJ: [
                {
                  "@id": "cat01",
                  "@name": "分類1",
                  CLASS: [
                    { "@code": "001", "@name": "項目1", "@level": "1" },
                  ],
                },
              ],
            },
            DATA_INF: {
              VALUE: [
                { $: "12345", "@cat01": "001", "@time": "2020" },
              ],
              RESULT_INF: { TOTAL_NUMBER: 1 },
            },
          },
        },
      });

      const client = new EStatClient(MOCK_APP_ID);
      const result = await client.getStatsData("0003000001", { limit: 50 });

      expect(fetch).toHaveBeenCalledOnce();
      const calledUrl = (fetch as ReturnType<typeof vi.fn>).mock.calls[0][0] as string;
      expect(calledUrl).toContain("getStatsData");
      expect(calledUrl).toContain(`appId=${MOCK_APP_ID}`);
      expect(calledUrl).toContain("statsDataId=0003000001");
      expect(calledUrl).toContain("limit=50");

      expect(result.totalCount).toBe(1);
      expect(result.data).toHaveLength(1);
      expect(result.data[0].value).toBe("12345");
      expect(result.classInfo).toHaveLength(1);
      expect(result.classInfo[0].id).toBe("cat01");
      expect(result.classInfo[0].code).toHaveLength(1);
    });

    it("handles single VALUE object (non-array)", async () => {
      mockFetchResponse({
        GET_STATS_DATA: {
          RESULT: { STATUS: 0 },
          STATISTICAL_DATA: {
            TABLE_INF: {},
            CLASS_INF: { CLASS_OBJ: [] },
            DATA_INF: {
              VALUE: { $: "99999", "@cat01": "001" },
              RESULT_INF: { TOTAL_NUMBER: 1 },
            },
          },
        },
      });

      const client = new EStatClient(MOCK_APP_ID);
      const result = await client.getStatsData("001");
      expect(result.data).toHaveLength(1);
      expect(result.data[0].value).toBe("99999");
    });
  });

  describe("getMetaInfo", () => {
    it("calls correct URL with statsDataId", async () => {
      mockFetchResponse({
        GET_META_INFO: {
          RESULT: { STATUS: 0 },
          METADATA_INF: {
            TABLE_INF: { "@id": "0003000001", STAT_NAME: { $: "テスト" } },
            CLASS_INF: {
              CLASS_OBJ: [
                {
                  "@id": "cat01",
                  "@name": "カテゴリ",
                  CLASS: { "@code": "01", "@name": "項目A", "@level": "1" },
                },
              ],
            },
          },
        },
      });

      const client = new EStatClient(MOCK_APP_ID);
      const result = await client.getMetaInfo("0003000001");

      expect(fetch).toHaveBeenCalledOnce();
      const calledUrl = (fetch as ReturnType<typeof vi.fn>).mock.calls[0][0] as string;
      expect(calledUrl).toContain("getMetaInfo");
      expect(calledUrl).toContain(`appId=${MOCK_APP_ID}`);
      expect(calledUrl).toContain("statsDataId=0003000001");

      expect(result.classInfo).toHaveLength(1);
      expect(result.classInfo[0].id).toBe("cat01");
      // Single CLASS object should be wrapped into array
      expect(result.classInfo[0].code).toHaveLength(1);
      expect(result.classInfo[0].code[0].code).toBe("01");
    });
  });

  describe("HTTP error handling", () => {
    it("throws on non-OK HTTP response", async () => {
      mockFetchResponse({}, 500);

      const client = new EStatClient(MOCK_APP_ID);
      await expect(client.searchStatistics("test")).rejects.toThrow(
        "e-Stat API HTTP error: 500",
      );
    });
  });
});
