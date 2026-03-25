/**
 * Japanese Public Holidays Calculator
 *
 * Implements all Japanese national holidays as defined by the
 * "Act on National Holidays" (国民の祝日に関する法律).
 *
 * Supports:
 * - Fixed-date holidays
 * - Happy Monday system (成人の日, 海の日, スポーツの日, 敬老の日)
 * - Equinox calculations (春分の日, 秋分の日)
 * - Substitute holidays (振替休日)
 * - Sandwich holidays (国民の休日)
 */
/**
 * Calculate the Nth weekday of a given month.
 * weekday: 0=Sunday, 1=Monday, ..., 6=Saturday
 */
function nthWeekdayOfMonth(year, month, weekday, nth) {
    const firstDay = new Date(year, month - 1, 1);
    const firstWeekday = firstDay.getDay();
    let day = 1 + ((weekday - firstWeekday + 7) % 7) + (nth - 1) * 7;
    return new Date(year, month - 1, day);
}
/**
 * Approximate Vernal Equinox Day (春分の日).
 * Based on the astronomical calculation formula commonly used for Japan.
 */
function vernalEquinoxDay(year) {
    if (year >= 1980 && year <= 2099) {
        return Math.floor(20.8431 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
    }
    if (year >= 2100 && year <= 2150) {
        return Math.floor(21.851 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
    }
    // Fallback for years outside known range
    return 20;
}
/**
 * Approximate Autumnal Equinox Day (秋分の日).
 */
function autumnalEquinoxDay(year) {
    if (year >= 1980 && year <= 2099) {
        return Math.floor(23.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
    }
    if (year >= 2100 && year <= 2150) {
        return Math.floor(24.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
    }
    return 23;
}
function formatDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}
function addDays(d, days) {
    const result = new Date(d);
    result.setDate(result.getDate() + days);
    return result;
}
/**
 * Get all Japanese national holidays for a given year.
 * Includes substitute holidays and sandwich holidays.
 */
export function getHolidays(year) {
    if (year < 1949) {
        return [];
    }
    const holidays = [];
    // --- Fixed & Happy Monday holidays ---
    // 元日 (New Year's Day) - January 1
    holidays.push({ date: `${year}-01-01`, name: "元日", nameEn: "New Year's Day" });
    // 成人の日 (Coming of Age Day) - 2nd Monday of January (since 2000)
    if (year >= 2000) {
        const d = nthWeekdayOfMonth(year, 1, 1, 2);
        holidays.push({ date: formatDate(d), name: "成人の日", nameEn: "Coming of Age Day" });
    }
    else {
        holidays.push({ date: `${year}-01-15`, name: "成人の日", nameEn: "Coming of Age Day" });
    }
    // 建国記念の日 (National Foundation Day) - February 11
    holidays.push({ date: `${year}-02-11`, name: "建国記念の日", nameEn: "National Foundation Day" });
    // 天皇誕生日 (Emperor's Birthday)
    if (year >= 2020) {
        // Current Emperor (令和) - February 23
        holidays.push({ date: `${year}-02-23`, name: "天皇誕生日", nameEn: "Emperor's Birthday" });
    }
    else if (year >= 1989 && year <= 2018) {
        // Emperor Akihito (平成) - December 23
        holidays.push({ date: `${year}-12-23`, name: "天皇誕生日", nameEn: "Emperor's Birthday" });
    }
    // 2019: No Emperor's Birthday (transition year)
    // 2019 Imperial Transition one-time holidays
    if (year === 2019) {
        holidays.push({ date: "2019-04-30", name: "国民の休日", nameEn: "Citizens' Holiday" });
        holidays.push({ date: "2019-05-01", name: "天皇の即位の日", nameEn: "Enthronement Day" });
        holidays.push({ date: "2019-05-02", name: "国民の休日", nameEn: "Citizens' Holiday" });
        holidays.push({ date: "2019-10-22", name: "即位礼正殿の儀", nameEn: "Enthronement Ceremony" });
    }
    // 春分の日 (Vernal Equinox Day)
    const vernalDay = vernalEquinoxDay(year);
    holidays.push({
        date: `${year}-03-${String(vernalDay).padStart(2, "0")}`,
        name: "春分の日",
        nameEn: "Vernal Equinox Day",
    });
    // 昭和の日 (Showa Day) - April 29
    if (year >= 2007) {
        holidays.push({ date: `${year}-04-29`, name: "昭和の日", nameEn: "Showa Day" });
    }
    else if (year >= 1989) {
        holidays.push({ date: `${year}-04-29`, name: "みどりの日", nameEn: "Greenery Day" });
    }
    // 憲法記念日 (Constitution Memorial Day) - May 3
    holidays.push({ date: `${year}-05-03`, name: "憲法記念日", nameEn: "Constitution Memorial Day" });
    // みどりの日 (Greenery Day) - May 4 (since 2007)
    if (year >= 2007) {
        holidays.push({ date: `${year}-05-04`, name: "みどりの日", nameEn: "Greenery Day" });
    }
    // こどもの日 (Children's Day) - May 5
    holidays.push({ date: `${year}-05-05`, name: "こどもの日", nameEn: "Children's Day" });
    // 海の日 (Marine Day) - 3rd Monday of July (since 2003)
    // 2020/2021: Olympic special dates
    if (year === 2020) {
        holidays.push({ date: "2020-07-23", name: "海の日", nameEn: "Marine Day" });
    }
    else if (year === 2021) {
        holidays.push({ date: "2021-07-22", name: "海の日", nameEn: "Marine Day" });
    }
    else if (year >= 2003) {
        const d = nthWeekdayOfMonth(year, 7, 1, 3);
        holidays.push({ date: formatDate(d), name: "海の日", nameEn: "Marine Day" });
    }
    else if (year >= 1996) {
        holidays.push({ date: `${year}-07-20`, name: "海の日", nameEn: "Marine Day" });
    }
    // 山の日 (Mountain Day) - August 11 (since 2016)
    // 2020/2021: Olympic special dates
    if (year === 2020) {
        holidays.push({ date: "2020-08-10", name: "山の日", nameEn: "Mountain Day" });
    }
    else if (year === 2021) {
        holidays.push({ date: "2021-08-08", name: "山の日", nameEn: "Mountain Day" });
    }
    else if (year >= 2016) {
        holidays.push({ date: `${year}-08-11`, name: "山の日", nameEn: "Mountain Day" });
    }
    // 敬老の日 (Respect for the Aged Day) - 3rd Monday of September (since 2003)
    if (year >= 2003) {
        const d = nthWeekdayOfMonth(year, 9, 1, 3);
        holidays.push({ date: formatDate(d), name: "敬老の日", nameEn: "Respect for the Aged Day" });
    }
    else {
        holidays.push({ date: `${year}-09-15`, name: "敬老の日", nameEn: "Respect for the Aged Day" });
    }
    // 秋分の日 (Autumnal Equinox Day)
    const autumnDay = autumnalEquinoxDay(year);
    holidays.push({
        date: `${year}-09-${String(autumnDay).padStart(2, "0")}`,
        name: "秋分の日",
        nameEn: "Autumnal Equinox Day",
    });
    // スポーツの日 (Sports Day) - 2nd Monday of October (since 2020)
    // 2020/2021: Olympic special dates
    if (year === 2020) {
        holidays.push({ date: "2020-07-24", name: "スポーツの日", nameEn: "Sports Day" });
    }
    else if (year === 2021) {
        holidays.push({ date: "2021-07-23", name: "スポーツの日", nameEn: "Sports Day" });
    }
    else if (year >= 2020) {
        const d = nthWeekdayOfMonth(year, 10, 1, 2);
        holidays.push({ date: formatDate(d), name: "スポーツの日", nameEn: "Sports Day" });
    }
    else if (year >= 2000) {
        const d = nthWeekdayOfMonth(year, 10, 1, 2);
        holidays.push({ date: formatDate(d), name: "体育の日", nameEn: "Health and Sports Day" });
    }
    else {
        holidays.push({ date: `${year}-10-10`, name: "体育の日", nameEn: "Health and Sports Day" });
    }
    // 文化の日 (Culture Day) - November 3
    holidays.push({ date: `${year}-11-03`, name: "文化の日", nameEn: "Culture Day" });
    // 勤労感謝の日 (Labor Thanksgiving Day) - November 23
    holidays.push({ date: `${year}-11-23`, name: "勤労感謝の日", nameEn: "Labor Thanksgiving Day" });
    // --- Substitute holidays (振替休日) ---
    // Only applies from 1973 onwards.
    // When a holiday falls on Sunday, the next non-holiday weekday becomes a substitute.
    // Before 2007: only move to next Monday (no rolling forward through consecutive holidays).
    // From 2007: roll forward through consecutive holidays.
    const holidayDates = new Set(holidays.map((h) => h.date));
    const substitutes = [];
    if (year >= 1973) {
        for (const h of holidays) {
            const d = new Date(h.date + "T00:00:00");
            if (d.getDay() === 0) {
                // Sunday
                let substitute = addDays(d, 1);
                if (year >= 2007) {
                    // From 2007: roll forward through consecutive holidays
                    while (holidayDates.has(formatDate(substitute))) {
                        substitute = addDays(substitute, 1);
                    }
                }
                // Before 2007: only move to next Monday, don't roll
                const subDate = formatDate(substitute);
                if (!holidayDates.has(subDate)) {
                    holidayDates.add(subDate);
                    substitutes.push({
                        date: subDate,
                        name: "振替休日",
                        nameEn: "Substitute Holiday",
                    });
                }
            }
        }
    }
    holidays.push(...substitutes);
    // --- Sandwich holidays (国民の休日) ---
    // Only applies from 1986 onwards.
    // A non-holiday weekday sandwiched between two holidays becomes a holiday.
    if (year >= 1986) {
        const sortedDates = [...holidayDates].sort();
        for (let i = 0; i < sortedDates.length - 1; i++) {
            const current = new Date(sortedDates[i] + "T00:00:00");
            const next = new Date(sortedDates[i + 1] + "T00:00:00");
            const diff = (next.getTime() - current.getTime()) / (1000 * 60 * 60 * 24);
            if (diff === 2) {
                const between = addDays(current, 1);
                const betweenDate = formatDate(between);
                if (!holidayDates.has(betweenDate) && between.getDay() !== 0) {
                    holidays.push({
                        date: betweenDate,
                        name: "国民の休日",
                        nameEn: "Citizens' Holiday",
                    });
                    holidayDates.add(betweenDate);
                }
            }
        }
    }
    // Sort by date
    holidays.sort((a, b) => a.date.localeCompare(b.date));
    return holidays;
}
/**
 * Check if a given date string (YYYY-MM-DD) is a Japanese public holiday.
 */
export function isHoliday(dateStr) {
    const d = new Date(dateStr + "T00:00:00");
    const year = d.getFullYear();
    const holidays = getHolidays(year);
    return holidays.find((h) => h.date === dateStr) ?? null;
}
/**
 * Check if a given date is a Japanese business day.
 * A business day is a weekday (Mon-Fri) that is not a public holiday.
 */
export function isBusinessDay(dateStr) {
    const d = new Date(dateStr + "T00:00:00");
    const dayOfWeek = d.getDay();
    // Weekend check
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        return false;
    }
    // Holiday check
    return isHoliday(dateStr) === null;
}
/**
 * Get the next business day from a given date.
 * If the given date is a business day, returns the next one (not the same day).
 */
export function getNextBusinessDay(dateStr) {
    let d = new Date(dateStr + "T00:00:00");
    d = addDays(d, 1);
    // Safety limit to prevent infinite loop
    let count = 0;
    while (!isBusinessDay(formatDate(d)) && count < 30) {
        d = addDays(d, 1);
        count++;
    }
    return formatDate(d);
}
/**
 * Get business days count between two dates (inclusive of start, exclusive of end).
 */
export function countBusinessDays(startDate, endDate) {
    let count = 0;
    let current = new Date(startDate + "T00:00:00");
    const end = new Date(endDate + "T00:00:00");
    while (current < end) {
        if (isBusinessDay(formatDate(current))) {
            count++;
        }
        current = addDays(current, 1);
    }
    return count;
}
//# sourceMappingURL=holidays.js.map