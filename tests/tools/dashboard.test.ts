import { describe, it, expect } from "vitest";
import {
  searchIndicatorsTool,
  getIndicatorDataTool,
  getRegionsTool,
} from "../../src/tools/dashboard.js";

describe("searchIndicatorsTool", () => {
  it("has correct name", () => {
    expect(searchIndicatorsTool.name).toBe("search_indicators");
  });

  it("has schema with keyword and lang fields", () => {
    const shape = searchIndicatorsTool.schema.shape;
    expect(shape).toHaveProperty("keyword");
    expect(shape).toHaveProperty("lang");
  });

  it("description mentions NO API key required", () => {
    expect(searchIndicatorsTool.description).toContain("NO API key required");
  });
});

describe("getIndicatorDataTool", () => {
  it("has correct name", () => {
    expect(getIndicatorDataTool.name).toBe("get_indicator_data");
  });

  it("has schema with required and optional fields", () => {
    const shape = getIndicatorDataTool.schema.shape;
    expect(shape).toHaveProperty("indicatorCode");
    expect(shape).toHaveProperty("regionCode");
    expect(shape).toHaveProperty("timePeriodFrom");
    expect(shape).toHaveProperty("timePeriodTo");
    expect(shape).toHaveProperty("lang");
  });

  it("description mentions NO API key required", () => {
    expect(getIndicatorDataTool.description).toContain("NO API key required");
  });
});

describe("getRegionsTool", () => {
  it("has correct name", () => {
    expect(getRegionsTool.name).toBe("get_regions");
  });

  it("has schema with lang field", () => {
    const shape = getRegionsTool.schema.shape;
    expect(shape).toHaveProperty("lang");
  });

  it("description mentions NO API key required", () => {
    expect(getRegionsTool.description).toContain("NO API key required");
  });
});
