// Listening progress on this device, saved under `dil-koprusu:listening:v1` (teacher approved, Stage D5a).
// Written only when a learner finishes a track (its questions answered and "Dinlemeyi bitir" tapped): the track's
// local date and the day for the weekly view. An unreadable value is never overwritten. Pure, tested in tests/model.
import { LISTENING_KEY } from '../storage-keys.ts';
import type { KeyStore } from '../profile/profile-model.ts';
import { addDay, isDate } from '../words/week.ts';

export interface ListeningProgress {
  version: 1;
  /** track id → local date (YYYY-MM-DD) it was last finished. */
  tracks: Record<string, string>;
  /** Local dates with a finished track (newest 14 kept), for "Bu hafta N gün çalıştın". */
  days: string[];
}

export interface ListeningState {
  status: 'empty' | 'ok' | 'unreadable';
  progress: ListeningProgress;
}

const EMPTY: ListeningProgress = { version: 1, tracks: {}, days: [] };
const TRACK_ID = /^[a-z]{2}-[a-c][12]-listen-\d+$/;

export function parseListening(raw: string | null): ListeningState {
  if (raw === null) return { status: 'empty', progress: EMPTY };
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (!v || typeof v !== 'object' || Array.isArray(v) || v.version !== 1) return { status: 'unreadable', progress: EMPTY };
    if (Object.keys(v).sort().join() !== 'days,tracks,version') return { status: 'unreadable', progress: EMPTY };
    const tracks = v.tracks as Record<string, unknown>;
    if (!tracks || typeof tracks !== 'object' || Array.isArray(tracks)) return { status: 'unreadable', progress: EMPTY };
    for (const [id, date] of Object.entries(tracks)) if (!TRACK_ID.test(id) || !isDate(date)) return { status: 'unreadable', progress: EMPTY };
    if (!Array.isArray(v.days) || !v.days.every(isDate)) return { status: 'unreadable', progress: EMPTY };
    return { status: 'ok', progress: { version: 1, tracks: tracks as Record<string, string>, days: v.days as string[] } };
  } catch {
    return { status: 'unreadable', progress: EMPTY };
  }
}

export function loadListening(store: KeyStore | null): ListeningState {
  if (!store) return { status: 'empty', progress: EMPTY };
  try {
    return parseListening(store.getItem(LISTENING_KEY));
  } catch {
    return { status: 'unreadable', progress: EMPTY };
  }
}

/** Marks a track as finished today. Unreadable saved data: kept in memory only. */
export function finishTrack(store: KeyStore | null, current: ListeningState, trackId: string, today: string): ListeningState {
  const progress: ListeningProgress = {
    version: 1,
    tracks: { ...current.progress.tracks, [trackId]: today },
    days: addDay(current.progress.days, today),
  };
  if (current.status === 'unreadable') return { status: 'unreadable', progress };
  try {
    store?.setItem(LISTENING_KEY, JSON.stringify(progress));
  } catch {
    /* storage full or blocked: the app keeps working for this visit */
  }
  return { status: 'ok', progress };
}
