// Writing progress on this device, saved under `dil-koprusu:writing:v1` (teacher approved, Stage H4, option 2A).
// Only which writing tasks were finished (local date) and the days, for the weekly view. Never the learner's text.
// An unreadable value is never overwritten. Pure, tested in tests/model.
import { WRITING_KEY } from '../storage-keys.ts';
import type { KeyStore } from '../profile/profile-model.ts';
import { addDay, isDate } from '../words/week.ts';

export interface WritingProgress {
  version: 1;
  /** task id → local date it was last finished. */
  tasks: Record<string, string>;
  /** Local dates with a finished task (newest 14 kept), for "Bu hafta N gün çalıştın". */
  days: string[];
}

export interface WritingState {
  status: 'empty' | 'ok' | 'unreadable';
  progress: WritingProgress;
}

const EMPTY: WritingProgress = { version: 1, tasks: {}, days: [] };
const TASK_ID = /^[a-z]{2}-[a-c][12]-write-\d+$/;

export function parseWriting(raw: string | null): WritingState {
  if (raw === null) return { status: 'empty', progress: EMPTY };
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    const bad: WritingState = { status: 'unreadable', progress: EMPTY };
    if (!v || typeof v !== 'object' || Array.isArray(v) || v.version !== 1) return bad;
    if (Object.keys(v).sort().join() !== 'days,tasks,version') return bad;
    const tasks = v.tasks;
    if (!tasks || typeof tasks !== 'object' || Array.isArray(tasks)) return bad;
    if (!Object.entries(tasks as Record<string, unknown>).every(([k, d]) => TASK_ID.test(k) && isDate(d))) return bad;
    if (!Array.isArray(v.days) || !v.days.every(isDate)) return bad;
    return { status: 'ok', progress: { version: 1, tasks: tasks as Record<string, string>, days: v.days as string[] } };
  } catch {
    return { status: 'unreadable', progress: EMPTY };
  }
}

export function loadWriting(store: KeyStore | null): WritingState {
  if (!store) return { status: 'empty', progress: EMPTY };
  try {
    return parseWriting(store.getItem(WRITING_KEY));
  } catch {
    return { status: 'unreadable', progress: EMPTY };
  }
}

/** Marks a task as finished today. Unreadable saved data: kept in memory only. */
export function finishWriting(store: KeyStore | null, current: WritingState, id: string, today: string): WritingState {
  const progress: WritingProgress = { ...current.progress, tasks: { ...current.progress.tasks, [id]: today }, days: addDay(current.progress.days, today) };
  if (current.status === 'unreadable') return { status: 'unreadable', progress };
  try {
    store?.setItem(WRITING_KEY, JSON.stringify(progress));
  } catch {
    /* storage full or blocked: the app keeps working for this visit */
  }
  return { status: 'ok', progress };
}
