import { describe, it, expect, vi, beforeEach } from "vitest";
import { DashboardClient } from "../../src/lib/dashboard.js";

// Mock global fetch
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

function mockResponse(body: unknown) {
  return {
    ok: true,
    status: 200,
    statusText: "OK",
    json: () => Promise.resolve(body),
  };
}

beforeEach(() => {
  mockFetch.mockReset();
});

describe("DashboardClient.getIndicators", () => {
  it("calls the correct endpoint with default lang", async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse({
        GET_INDICATOR_INFO: {
          RESULT: { STATUS: 0 },
          INDICATOR_INFO: [
            {
              INDICATOR_CODE: "0101",
              INDICATOR_NAME: "総人口",
              STATISTICS_NAME: "人口推計",
              CYCLE: "月次",
              REGION_TYPE: "都道府県",
            },
          ],
        },
      }),
    );

    const client = new DashboardClient();
    const result = await client.getIndicators();

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const url = mockFetch.mock.calls[0][0] as string;
    expect(url).toContain("/getIndicatorInfo");
    expect(url).toContain("Lang=JP");

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      indicatorCode: "0101",
      indicatorName: "総人口",
      statisticsName: "人口推計",
      cycle: "月次",
      regionType: "都道府県",
    });
  });

  it("passes EN lang parameter", async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse({
        GET_INDICATOR_INFO: {
          RESULT: { STATUS: 0 },
          INDICATOR_INFO: [],
        },
      }),
    );

    const client = new DashboardClient();
    await client.getIndicators({ lang: "EN" });

    const url = mockFetch.mock.calls[0][0] as string;
    expect(url).toContain("Lang=EN");
  });

  it("filters by keyword client-side", async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse({
        GET_INDICATOR_INFO: {
          RESULT: { STATUS: 0 },
          INDICATOR_INFO: [
            {
              INDICATOR_CODE: "0101",
              INDICATOR_NAME: "総人口",
              STATISTICS_NAME: "人口推計",
              CYCLE: "月次",
              REGION_TYPE: "都道府県",
            },
            {
              INDICATOR_CODE: "0201",
              INDICATOR_NAME: "GDP",
              STATISTICS_NAME: "国民経済計算",
              CYCLE: "年次",
              REGION_TYPE: "全国",
            },
          ],
        },
      }),
    );

    const client = new DashboardClient();
    const result = await client.getIndicators({ keyword: "人口" });

    expect(result).toHaveLength(1);
    expect(result[0].indicatorCode).toBe("0101");
  });

  it("throws on non-zero status", async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse({
        GET_INDICATOR_INFO: {
          RESULT: { STATUS: 1, ERROR_MSG: "Something went wrong" },
        },
      }),
    );

    const client = new DashboardClient();
    await expect(client.getIndicators()).rejects.toThrow(
      "Dashboard API error: Something went wrong",
    );
  });
});

describe("DashboardClient.getData", () => {
  it("calls the correct endpoint with indicator code", async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse({
        GET_DATA: {
          RESULT: { STATUS: 0 },
          DATA_INF: {
            DATA_OBJ: [{ value: 126_000_000 }],
          },
        },
      }),
    );

    const client = new DashboardClient();
    const result = await client.getData("0101");

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const url = mockFetch.mock.calls[0][0] as string;
    expect(url).toContain("/getData");
    expect(url).toContain("IndicatorCode=0101");
    expect(url).toContain("Lang=JP");

    expect(result.data).toHaveLength(1);
    expect(result.totalCount).toBe(1);
  });

  it("includes optional parameters in the URL", async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse({
        GET_DATA: {
          RESULT: { STATUS: 0 },
          DATA_INF: { DATA_OBJ: [] },
        },
      }),
    );

    const client = new DashboardClient();
    await client.getData("0101", {
      regionCode: "13000",
      timePeriodFrom: "2020",
      timePeriodTo: "2024",
      lang: "EN",
    });

    const url = mockFetch.mock.calls[0][0] as string;
    expect(url).toContain("RegionCode=13000");
    expect(url).toContain("TimePeriodFrom=2020");
    expect(url).toContain("TimePeriodTo=2024");
    expect(url).toContain("Lang=EN");
  });

  it("throws on non-zero status", async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse({
        GET_DATA: {
          RESULT: { STATUS: 1, ERROR_MSG: "Invalid indicator" },
        },
      }),
    );

    const client = new DashboardClient();
    await expect(client.getData("9999")).rejects.toThrow(
      "Dashboard API error: Invalid indicator",
    );
  });
});

describe("DashboardClient.getRegions", () => {
  it("calls the correct endpoint", async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse({
        GET_REGION_INFO: {
          RESULT: { STATUS: 0 },
          REGION_INFO: [
            { REGION_CODE: "13000", REGION_NAME: "東京都" },
          ],
        },
      }),
    );

    const client = new DashboardClient();
    const result = await client.getRegions();

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const url = mockFetch.mock.calls[0][0] as string;
    expect(url).toContain("/getRegionInfo");
    expect(url).toContain("Lang=JP");

    expect(result).toHaveLength(1);
  });

  it("throws on non-zero status", async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse({
        GET_REGION_INFO: {
          RESULT: { STATUS: 1, ERROR_MSG: "Region error" },
        },
      }),
    );

    const client = new DashboardClient();
    await expect(client.getRegions()).rejects.toThrow(
      "Dashboard API error: Region error",
    );
  });
});
