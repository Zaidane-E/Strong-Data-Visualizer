/**
 * Parse an ISO week string (YYYY-Www) into year and week number.
 */
function parseISOWeek(weekStr: string): { year: number; week: number } {
  const match = weekStr.match(/^(\d{4})-W(\d{2})$/);
  if (!match) throw new Error(`Invalid ISO week string: ${weekStr}`);
  return { year: parseInt(match[1], 10), week: parseInt(match[2], 10) };
}

/**
 * Format year and week number into an ISO week string (YYYY-Www).
 */
function formatISOWeek(year: number, week: number): string {
  return `${year}-W${String(week).padStart(2, "0")}`;
}

/**
 * Get the number of ISO weeks in a given year.
 * Most years have 52 weeks, but some have 53.
 */
function getISOWeeksInYear(year: number): number {
  // A year has 53 weeks if Jan 1 is Thursday, or Dec 31 is Thursday
  const jan1 = new Date(year, 0, 1);
  const dec31 = new Date(year, 11, 31);
  const jan1Day = jan1.getDay();
  const dec31Day = dec31.getDay();
  // Thursday is day 4
  return jan1Day === 4 || dec31Day === 4 ? 53 : 52;
}

/**
 * Generate all ISO week strings between start and end (inclusive).
 */
function generateWeekRange(startWeek: string, endWeek: string): string[] {
  const start = parseISOWeek(startWeek);
  const end = parseISOWeek(endWeek);
  const weeks: string[] = [];

  let year = start.year;
  let week = start.week;

  while (year < end.year || (year === end.year && week <= end.week)) {
    weeks.push(formatISOWeek(year, week));
    week++;
    const weeksInYear = getISOWeeksInYear(year);
    if (week > weeksInYear) {
      week = 1;
      year++;
    }
  }

  return weeks;
}

/**
 * Fill missing weeks in a dataset with a default value.
 * Takes an array of objects with a `week` property and fills gaps.
 */
export function fillMissingWeeks<T extends { week: string }>(
  data: T[],
  defaultValue: Omit<T, "week">
): T[] {
  if (data.length === 0) return [];

  const sorted = [...data].sort((a, b) => a.week.localeCompare(b.week));
  const firstWeek = sorted[0].week;
  const lastWeek = sorted[sorted.length - 1].week;

  const allWeeks = generateWeekRange(firstWeek, lastWeek);
  const dataMap = new Map(sorted.map((item) => [item.week, item]));

  return allWeeks.map((week) => {
    const existing = dataMap.get(week);
    if (existing) return existing;
    return { ...defaultValue, week } as T;
  });
}
