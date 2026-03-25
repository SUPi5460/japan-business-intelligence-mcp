import { describe, it, expect } from "vitest";
import {
  getHolidays,
  isHoliday,
  isBusinessDay,
  getNextBusinessDay,
  countBusinessDays,
} from "../../src/lib/holidays.js";

describe("getHolidays", () => {
  it("returns >= 16 holidays for 2026", () => {
    const holidays = getHolidays(2026);
    expect(holidays.length).toBeGreaterThanOrEqual(16);
  });

  it("includes 元日 (2026-01-01)", () => {
    const holidays = getHolidays(2026);
    const gantan = holidays.find((h) => h.date === "2026-01-01");
    expect(gantan).toBeDefined();
    expect(gantan!.name).toBe("元日");
    expect(gantan!.nameEn).toBe("New Year's Day");
  });

  it("includes 天皇誕生日 (2026-02-23)", () => {
    const holidays = getHolidays(2026);
    const emperor = holidays.find((h) => h.date === "2026-02-23");
    expect(emperor).toBeDefined();
    expect(emperor!.name).toBe("天皇誕生日");
    expect(emperor!.nameEn).toBe("Emperor's Birthday");
  });

  it("returns empty array for years before 1949", () => {
    expect(getHolidays(1948)).toEqual([]);
    expect(getHolidays(1900)).toEqual([]);
    expect(getHolidays(0)).toEqual([]);
  });

  // --- Historical Emperor's Birthday ---
  it("includes Emperor's Birthday on Dec 23 for 2018 (Heisei era)", () => {
    const holidays = getHolidays(2018);
    const emperor = holidays.find((h) => h.name === "天皇誕生日");
    expect(emperor).toBeDefined();
    expect(emperor!.date).toBe("2018-12-23");
  });

  it("includes Emperor's Birthday on Dec 23 for 1989 (start of Heisei)", () => {
    const holidays = getHolidays(1989);
    const emperor = holidays.find((h) => h.name === "天皇誕生日");
    expect(emperor).toBeDefined();
    expect(emperor!.date).toBe("1989-12-23");
  });

  it("does NOT include Emperor's Birthday for 2019 (transition year)", () => {
    const holidays = getHolidays(2019);
    const emperor = holidays.find((h) => h.name === "天皇誕生日");
    expect(emperor).toBeUndefined();
  });

  // --- 2019 Imperial Transition holidays ---
  it("includes 2019 enthronement holidays", () => {
    const holidays = getHolidays(2019);
    const enthronement = holidays.find((h) => h.date === "2019-05-01");
    expect(enthronement).toBeDefined();
    expect(enthronement!.name).toBe("天皇の即位の日");

    const ceremony = holidays.find((h) => h.date === "2019-10-22");
    expect(ceremony).toBeDefined();
    expect(ceremony!.name).toBe("即位礼正殿の儀");

    // Citizens' holidays around abdication/enthronement
    const apr30 = holidays.find((h) => h.date === "2019-04-30");
    expect(apr30).toBeDefined();
    expect(apr30!.name).toBe("国民の休日");

    const may2 = holidays.find((h) => h.date === "2019-05-02");
    expect(may2).toBeDefined();
    expect(may2!.name).toBe("国民の休日");
  });

  it("does NOT include 2019 enthronement holidays in other years", () => {
    const holidays2020 = getHolidays(2020);
    expect(holidays2020.find((h) => h.name === "天皇の即位の日")).toBeUndefined();
    expect(holidays2020.find((h) => h.name === "即位礼正殿の儀")).toBeUndefined();
  });

  // --- 2020/2021 Olympic holiday shifts ---
  it("has Olympic-shifted holidays for 2020", () => {
    const holidays = getHolidays(2020);
    const marine = holidays.find((h) => h.name === "海の日");
    expect(marine).toBeDefined();
    expect(marine!.date).toBe("2020-07-23");

    const sports = holidays.find((h) => h.name === "スポーツの日");
    expect(sports).toBeDefined();
    expect(sports!.date).toBe("2020-07-24");

    const mountain = holidays.find((h) => h.name === "山の日");
    expect(mountain).toBeDefined();
    expect(mountain!.date).toBe("2020-08-10");
  });

  it("has Olympic-shifted holidays for 2021", () => {
    const holidays = getHolidays(2021);
    const marine = holidays.find((h) => h.name === "海の日");
    expect(marine).toBeDefined();
    expect(marine!.date).toBe("2021-07-22");

    const sports = holidays.find((h) => h.name === "スポーツの日");
    expect(sports).toBeDefined();
    expect(sports!.date).toBe("2021-07-23");

    const mountain = holidays.find((h) => h.name === "山の日");
    expect(mountain).toBeDefined();
    expect(mountain!.date).toBe("2021-08-08");
  });

  it("has normal holiday dates for 2022 (no Olympic shift)", () => {
    const holidays = getHolidays(2022);
    // Marine Day should be 3rd Monday of July (July 18, 2022)
    const marine = holidays.find((h) => h.name === "海の日");
    expect(marine).toBeDefined();
    expect(marine!.date).toBe("2022-07-18");

    // Mountain Day should be Aug 11
    const mountain = holidays.find((h) => h.name === "山の日");
    expect(mountain).toBeDefined();
    expect(mountain!.date).toBe("2022-08-11");
  });

  // --- Substitute/sandwich holiday era constraints ---
  it("has NO substitute holidays before 1973", () => {
    const holidays = getHolidays(1972);
    const furikae = holidays.filter((h) => h.name === "振替休日");
    expect(furikae.length).toBe(0);
  });

  it("has NO sandwich holidays before 1986", () => {
    const holidays = getHolidays(1985);
    const kokumin = holidays.filter((h) => h.name === "国民の休日" && !holidays.some(
      (h2) => h2.date === h.date && h2.name !== "国民の休日"
    ));
    // Filter out any that might have been added via other mechanisms
    const sandwichOnly = holidays.filter((h) => h.nameEn === "Citizens' Holiday");
    expect(sandwichOnly.length).toBe(0);
  });

  it("holidays are sorted by date", () => {
    const holidays = getHolidays(2026);
    for (let i = 1; i < holidays.length; i++) {
      expect(holidays[i].date >= holidays[i - 1].date).toBe(true);
    }
  });

  it("includes 振替休日 when holiday falls on Sunday", () => {
    // 2026-05-03 (憲法記念日) is a Sunday, so 2026-05-06 should be 振替休日
    // (May 4 and May 5 are also holidays, so substitute rolls to May 6)
    const holidays = getHolidays(2026);
    const furikae = holidays.filter((h) => h.name === "振替休日");
    expect(furikae.length).toBeGreaterThanOrEqual(1);

    // Verify at least one substitute holiday exists in the year
    const substituteNames = holidays.filter((h) => h.nameEn === "Substitute Holiday");
    expect(substituteNames.length).toBeGreaterThanOrEqual(1);
  });
});

describe("isHoliday", () => {
  it("returns holiday object for 2026-01-01 (元日)", () => {
    const result = isHoliday("2026-01-01");
    expect(result).not.toBeNull();
    expect(result!.name).toBe("元日");
    expect(result!.nameEn).toBe("New Year's Day");
    expect(result!.date).toBe("2026-01-01");
  });

  it("returns null for 2026-03-24 (regular Tuesday)", () => {
    const result = isHoliday("2026-03-24");
    expect(result).toBeNull();
  });

  it("returns null for 2026-03-28 (Saturday, not a holiday)", () => {
    const result = isHoliday("2026-03-28");
    expect(result).toBeNull();
  });
});

describe("isBusinessDay", () => {
  it("returns true for 2026-03-24 (Tuesday)", () => {
    expect(isBusinessDay("2026-03-24")).toBe(true);
  });

  it("returns false for 2026-03-28 (Saturday)", () => {
    expect(isBusinessDay("2026-03-28")).toBe(false);
  });

  it("returns false for 2026-03-29 (Sunday)", () => {
    expect(isBusinessDay("2026-03-29")).toBe(false);
  });

  it("returns false for 2026-01-01 (holiday)", () => {
    expect(isBusinessDay("2026-01-01")).toBe(false);
  });
});

describe("getNextBusinessDay", () => {
  it("from Friday 2026-03-27, next is Monday 2026-03-30", () => {
    expect(getNextBusinessDay("2026-03-27")).toBe("2026-03-30");
  });

  it("from 2025-12-31 (Wed), next is 2026-01-02 (skip Jan 1 holiday)", () => {
    expect(getNextBusinessDay("2025-12-31")).toBe("2026-01-02");
  });
});

describe("countBusinessDays", () => {
  it("Mon to Sat (2026-03-23 to 2026-03-28) = 5 business days", () => {
    // Mon(23), Tue(24), Wed(25), Thu(26), Fri(27) = 5 business days
    // Sat(28) is exclusive end
    expect(countBusinessDays("2026-03-23", "2026-03-28")).toBe(5);
  });

  it("same date returns 0", () => {
    expect(countBusinessDays("2026-03-24", "2026-03-24")).toBe(0);
  });

  it("across a holiday week (Golden Week 2026)", () => {
    // 2026 Golden Week: May 3 (Sun), 4 (Mon holiday), 5 (Tue holiday), 6 (Wed substitute)
    // Count business days from May 1 (Fri) to May 8 (Fri)
    // May 1 (Fri) = business day
    // May 2 (Sat) = weekend
    // May 3 (Sun) = weekend + holiday
    // May 4 (Mon) = holiday (みどりの日)
    // May 5 (Tue) = holiday (こどもの日)
    // May 6 (Wed) = substitute holiday (振替休日 for May 3)
    // May 7 (Thu) = business day
    // May 8 (Fri) = exclusive end
    const count = countBusinessDays("2026-05-01", "2026-05-08");
    expect(count).toBe(2);
  });
});
