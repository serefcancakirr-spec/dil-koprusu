// Speaking progress on this device, saved under `dil-koprusu:speaking:v1` (teacher approved, Stage D6a, option A).
// Only which shadowing tracks and "30 saniye konuş" tasks were finished (local date) and the days, for the weekly view.
// Never any audio: recordings stay in memory and are gone when the page closes. An unreadable value is never overwritten.
// Pure, tested in tests/model.
import { SPEAKING_KEY } from '../storage-keys.ts';
import type { KeyStore } from '../profile/profile-model.ts';
import { addDay, isDate } from '../words/week.ts';

export interface SpeakingProgress {
  version: 1;
  /** listening track id → local date its shadowing was last finished. */
  shadow: Record<string, string>;
  /** task id → local date it was last finished. */
  tasks: Record<string, string>;
  /** Local dates with something finished (newest 14 kept), for "Bu hafta N gün çalıştın". */
  days: string[];
}

export interface SpeakingState {
  status: 'empty' | 'ok' | 'unreadable';
  progress: SpeakingProgress;
}

const EMPTY: SpeakingProgress = { version: 1, shadow: {}, tasks: {}, days: [] };
const TRACK_ID = /^[a-z]{2}-[a-c][12]-listen-\d+$/;
const TASK_ID = /^[a-z]{2}-[a-c][12]-speak-\d+$/;

function dates(v: unknown, id: RegExp): v is Record<string, string> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v)
    && Object.entries(v as Record<string, unknown>).every(([k, d]) => id.test(k) && isDate(d));
}

export function parseSpeaking(raw: string | null): SpeakingState {
  if (raw === null) return { status: 'empty', progress: EMPTY };
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    const bad: SpeakingState = { status: 'unreadable', progress: EMPTY };
    if (!v || typeof v !== 'object' || Array.isArray(v) || v.version !== 1) return bad;
    if (Object.keys(v).sort().join() !== 'days,shadow,tasks,version') return bad;
    if (!dates(v.shadow, TRACK_ID) || !dates(v.tasks, TASK_ID)) return bad;
    if (!Array.isArray(v.days) || !v.days.every(isDate)) return bad;
    return { status: 'ok', progress: { version: 1, shadow: v.shadow, tasks: v.tasks, days: v.days as string[] } };
  } catch {
    return { status: 'unreadable', progress: EMPTY };
  }
}

export function loadSpeaking(store: KeyStore | null): SpeakingState {
  if (!store) return { status: 'empty', progress: EMPTY };
  try {
    return parseSpeaking(store.getItem(SPEAKING_KEY));
  } catch {
    return { status: 'unreadable', progress: EMPTY };
  }
}

/** Marks a shadowing track or a task as finished today. Unreadable saved data: kept in memory only. */
export function finishSpeaking(store: KeyStore | null, current: SpeakingState, kind: 'shadow' | 'tasks', id: string, today: string): SpeakingState {
  const progress: SpeakingProgress = {
    ...current.progress,
    [kind]: { ...current.progress[kind], [id]: today },
    days: addDay(current.progress.days, today),
  };
  if (current.status === 'unreadable') return { status: 'unreadable', progress };
  try {
    store?.setItem(SPEAKING_KEY, JSON.stringify(progress));
  } catch {
    /* storage full or blocked: the app keeps working for this visit */
  }
  return { status: 'ok', progress };
}
