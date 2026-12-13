// Reading progress on this device, saved under `dil-koprusu:reading:v1` (teacher approved, Stage D4a).
// Written only when a learner finishes a chapter (its 2 questions answered and "Bölümü bitir" tapped): the chapter's
// local date and the day for the weekly view. An unreadable value is never overwritten. Pure, tested in tests/model.
import { READING_KEY } from '../storage-keys.ts';
import type { KeyStore } from '../profile/profile-model.ts';
import { addDay, isDate } from '../words/week.ts';

export interface ReadingProgress {
  version: 1;
  /** chapter id → local date (YYYY-MM-DD) it was last finished. */
  chapters: Record<string, string>;
  /** Local dates with a finished chapter (newest 14 kept), for "Bu hafta N gün çalıştın". */
  days: string[];
}

export interface ReadingState {
  status: 'empty' | 'ok' | 'unreadable';
  progress: ReadingProgress;
}

const EMPTY: ReadingProgress = { version: 1, chapters: {}, days: [] };
const CHAPTER_ID = /^[a-z]{2}-[a-c][12]-[a-z0-9-]+-\d+$/;

export function parseReading(raw: string | null): ReadingState {
  if (raw === null) return { status: 'empty', progress: EMPTY };
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (!v || typeof v !== 'object' || Array.isArray(v) || v.version !== 1) return { status: 'unreadable', progress: EMPTY };
    if (Object.keys(v).sort().join() !== 'chapters,days,version') return { status: 'unreadable', progress: EMPTY };
    const chapters = v.chapters as Record<string, unknown>;
    if (!chapters || typeof chapters !== 'object' || Array.isArray(chapters)) return { status: 'unreadable', progress: EMPTY };
    for (const [id, date] of Object.entries(chapters)) if (!CHAPTER_ID.test(id) || !isDate(date)) return { status: 'unreadable', progress: EMPTY };
    if (!Array.isArray(v.days) || !v.days.every(isDate)) return { status: 'unreadable', progress: EMPTY };
    return { status: 'ok', progress: { version: 1, chapters: chapters as Record<string, string>, days: v.days as string[] } };
  } catch {
    return { status: 'unreadable', progress: EMPTY };
  }
}

export function loadReading(store: KeyStore | null): ReadingState {
  if (!store) return { status: 'empty', progress: EMPTY };
  try {
    return parseReading(store.getItem(READING_KEY));
  } catch {
    return { status: 'unreadable', progress: EMPTY };
  }
}

/** Marks a chapter as finished today. Unreadable saved data: kept in memory only. */
export function finishChapter(store: KeyStore | null, current: ReadingState, chapterId: string, today: string): ReadingState {
  const progress: ReadingProgress = {
    version: 1,
    chapters: { ...current.progress.chapters, [chapterId]: today },
    days: addDay(current.progress.days, today),
  };
  if (current.status === 'unreadable') return { status: 'unreadable', progress };
  try {
    store?.setItem(READING_KEY, JSON.stringify(progress));
  } catch {
    /* storage full or blocked: the app keeps working for this visit */
  }
  return { status: 'ok', progress };
}

/** Index of the first unfinished chapter (the chapter count when all are finished). */
export function nextChapterIndex(progress: ReadingProgress, chapterIds: string[]): number {
  const i = chapterIds.findIndex((id) => !progress.chapters[id]);
  return i < 0 ? chapterIds.length : i;
}

export function finishedCount(progress: ReadingProgress, chapterIds: string[]): number {
  return chapterIds.filter((id) => progress.chapters[id]).length;
}
