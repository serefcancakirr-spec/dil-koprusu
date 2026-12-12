// The learner's profile on this device: which language is chosen and the level of each language.
// Saved under ONE key, `dil-koprusu:profile:v1` (teacher approved, Stage D2). Written only when the learner chooses
// a language, finishes the placement test or picks a level — never by a visit. An unreadable value is never overwritten.
// Pure functions, tested in tests/model/d2-profile.test.ts.
import { LEVELS, type LanguageId, type Level } from '../languages.ts';

export const PROFILE_KEY = 'dil-koprusu:profile:v1';
/** Every key the app writes. "Bu cihazdaki verilerimi sil" removes exactly these. */
export const APP_STORAGE_KEYS = [PROFILE_KEY] as const;

/** How the level was set: by the placement test, chosen by the learner, or "A1'den başla". */
export type LevelSource = 'test' | 'self' | 'start';

export interface LanguageProgress {
  level: Level;
  source: LevelSource;
  /** Local date of the placement test, YYYY-MM-DD (only when source is 'test'). */
  testedAt?: string;
  /** Correct answers per level A1…C1 in the placement test; null = that level was not asked. */
  counts?: (number | null)[];
}

export interface Profile {
  version: 1;
  current: LanguageId;
  languages: Partial<Record<LanguageId, LanguageProgress>>;
}

/**
 * empty = nothing saved yet; ok = saved and readable; unreadable = a value we cannot read is saved: it is left alone,
 * and the learner's choices are kept in memory only for this visit (profile).
 */
export interface ProfileState {
  status: 'empty' | 'ok' | 'unreadable';
  profile: Profile | null;
}

const LANGUAGE_IDS: readonly string[] = ['en', 'de'];
const isLevel = (v: unknown): v is Level => typeof v === 'string' && (LEVELS as readonly string[]).includes(v);

function isProgress(v: unknown): v is LanguageProgress {
  if (!v || typeof v !== 'object') return false;
  const p = v as Record<string, unknown>;
  if (!isLevel(p.level) || !['test', 'self', 'start'].includes(p.source as string)) return false;
  if (p.testedAt !== undefined && !(typeof p.testedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.testedAt))) return false;
  if (p.counts !== undefined) {
    if (!Array.isArray(p.counts) || p.counts.length !== LEVELS.length) return false;
    if (!p.counts.every((c) => c === null || (Number.isInteger(c) && (c as number) >= 0 && (c as number) <= 4))) return false;
  }
  return true;
}

/** Reads the saved text. Anything that is not exactly our shape counts as unreadable (and is left alone). */
export function parseProfile(raw: string | null): ProfileState {
  if (raw === null) return { status: 'empty', profile: null };
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (!v || typeof v !== 'object' || v.version !== 1 || !LANGUAGE_IDS.includes(v.current as string)) return { status: 'unreadable', profile: null };
    const langs = v.languages as Record<string, unknown> | undefined;
    if (!langs || typeof langs !== 'object' || Array.isArray(langs)) return { status: 'unreadable', profile: null };
    for (const [id, progress] of Object.entries(langs)) {
      if (!LANGUAGE_IDS.includes(id) || !isProgress(progress)) return { status: 'unreadable', profile: null };
    }
    return { status: 'ok', profile: v as unknown as Profile };
  } catch {
    return { status: 'unreadable', profile: null };
  }
}

/** The profile after choosing a language (keeps every level already saved). */
export function chooseLanguage(profile: Profile | null, language: LanguageId): Profile {
  return { version: 1, current: language, languages: { ...(profile?.languages ?? {}) } };
}

/** The profile after setting a language's level. */
export function setProgress(profile: Profile | null, language: LanguageId, progress: LanguageProgress): Profile {
  return { version: 1, current: language, languages: { ...(profile?.languages ?? {}), [language]: progress } };
}

/** Local date as YYYY-MM-DD. */
export function localDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
/** "2026-12-12" → "12 Aralık 2026". */
export function turkishDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Minimal storage interface (localStorage in the app, a Map in tests). */
export interface KeyStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function loadProfile(store: KeyStore | null): ProfileState {
  if (!store) return { status: 'empty', profile: null };
  try {
    return parseProfile(store.getItem(PROFILE_KEY));
  } catch {
    return { status: 'unreadable', profile: null };
  }
}

/** Saves unless the saved value is unreadable (then it is kept in memory only). Returns the new state. */
export function saveProfile(store: KeyStore | null, current: ProfileState, next: Profile): ProfileState {
  if (current.status === 'unreadable') return { status: 'unreadable', profile: next };
  try {
    store?.setItem(PROFILE_KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: the app keeps working for this visit */
  }
  return { status: 'ok', profile: next };
}

/** "Bu cihazdaki verilerimi sil": removes only the app's own keys. */
export function clearAppData(store: KeyStore | null): ProfileState {
  for (const key of APP_STORAGE_KEYS) {
    try {
      store?.removeItem(key);
    } catch {
      /* nothing to do */
    }
  }
  return { status: 'empty', profile: null };
}
