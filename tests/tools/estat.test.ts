import { describe, it, expect } from "vitest";
import {
  searchStatisticsTool,
  getStatsDataTool,
  getMetaInfoTool,
} from "../../src/tools/estat.js";

describe("e-Stat MCP Tool definitions", () => {
  describe("searchStatisticsTool", () => {
    it("has correct name", () => {
      expect(searchStatisticsTool.name).toBe("search_statistics");
    });

    it("has a description", () => {
      expect(searchStatisticsTool.description).toBeTruthy();
    });

    it("schema accepts keyword and limit", () => {
      const result = searchStatisticsTool.schema.safeParse({
        keyword: "人口",
        limit: 10,
      });
      expect(result.success).toBe(true);
    });

    it("schema requires keyword", () => {
      const result = searchStatisticsTool.schema.safeParse({ limit: 10 });
      expect(result.success).toBe(false);
    });

    it("schema rejects limit > 100", () => {
      const result = searchStatisticsTool.schema.safeParse({
        keyword: "test",
        limit: 101,
      });
      expect(result.success).toBe(false);
    });

    it("schema defaults limit to 10", () => {
      const result = searchStatisticsTool.schema.safeParse({
        keyword: "test",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.limit).toBe(10);
      }
    });
  });

  describe("getStatsDataTool", () => {
    it("has correct name", () => {
      expect(getStatsDataTool.name).toBe("get_stats_data");
    });

    it("has a description", () => {
      expect(getStatsDataTool.description).toBeTruthy();
    });

    it("schema accepts statsDataId and limit", () => {
      const result = getStatsDataTool.schema.safeParse({
        statsDataId: "0003000001",
        limit: 100,
      });
      expect(result.success).toBe(true);
    });

    it("schema requires statsDataId", () => {
      const result = getStatsDataTool.schema.safeParse({ limit: 100 });
      expect(result.success).toBe(false);
    });

    it("schema rejects limit > 1000", () => {
      const result = getStatsDataTool.schema.safeParse({
        statsDataId: "001",
        limit: 1001,
      });
      expect(result.success).toBe(false);
    });

    it("schema defaults limit to 100", () => {
      const result = getStatsDataTool.schema.safeParse({
        statsDataId: "001",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.limit).toBe(100);
      }
    });
  });

  describe("getMetaInfoTool", () => {
    it("has correct name", () => {
      expect(getMetaInfoTool.name).toBe("get_meta_info");
    });

    it("has a description", () => {
      expect(getMetaInfoTool.description).toBeTruthy();
    });

    it("schema accepts statsDataId", () => {
      const result = getMetaInfoTool.schema.safeParse({
        statsDataId: "0003000001",
      });
      expect(result.success).toBe(true);
    });

    it("schema requires statsDataId", () => {
      const result = getMetaInfoTool.schema.safeParse({});
      expect(result.success).toBe(false);
    });
  });
});
