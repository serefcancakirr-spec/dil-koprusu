// Local dates (YYYY-MM-DD) and the weekly view "Bu hafta N gün çalıştın" (Stage D4a, teacher's choice: a gentle
// Monday–Sunday view; nothing resets, missed days are not shown in red). Pure, tested in tests/model.

export function isDate(v: unknown): v is string {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
}

/** The date `n` days after `date` (n may be negative). */
export function plusDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Adds a day to a sorted list of days, keeping the newest 14. */
export function addDay(days: string[], date: string): string[] {
  return [...new Set([...days, date])].sort().slice(-14);
}

/** Monday of the week of `date`. */
export function mondayOf(date: string): string {
  const weekday = (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday 0 … Sunday 6
  return plusDays(date, -weekday);
}

export const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'] as const;
export const WEEKDAY_NAMES = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'] as const;

export interface Week {
  /** Monday … Sunday of this week. */
  dates: string[];
  studied: boolean[];
  /** Index of today (0 = Monday). */
  today: number;
  count: number;
  /** Sunday with at least one day: Menti congratulates. */
  weekEnd: boolean;
}

/** This week's days, from every list of studied days (reading and word deck). */
export function weekOf(today: string, ...lists: string[][]): Week {
  const monday = mondayOf(today);
  const dates = Array.from({ length: 7 }, (_, i) => plusDays(monday, i));
  const all = new Set(lists.flat());
  const studied = dates.map((d) => all.has(d));
  const count = studied.filter(Boolean).length;
  const index = dates.indexOf(today);
  return { dates, studied, today: index, count, weekEnd: index === 6 && count > 0 };
}
