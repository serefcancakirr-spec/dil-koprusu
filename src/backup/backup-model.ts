// Stage D7c: back up and restore Dil Köprüsü's saved data as a file on the device (pure, tested). The file holds the raw
// saved text of every key in APP_STORAGE_KEYS, so the shapes never change:
// {app: "dil-koprusu", version: 1, createdAt, data: {key: raw text}}. Restoring replaces this device's Dil Köprüsü data;
// if the browser refuses a write, everything is put back. Nothing is sent anywhere.
import { APP_STORAGE_KEYS, GRAMMAR_KEY, LISTENING_KEY, PROFILE_KEY, READING_KEY, SPEAKING_KEY, WORDS_KEY, WRITING_KEY } from '../storage-keys.ts';
import { parseProfile, type KeyStore } from '../profile/profile-model.ts';
import { parseGrammar } from '../grammar/grammar-progress.ts';
import { parseReading } from '../reading/reading-progress.ts';
import { parseListening } from '../listening/listening-progress.ts';
import { parseSpeaking } from '../speaking/speaking-progress.ts';
import { parseWriting } from '../writing/writing-progress.ts';
import { parseWords } from '../words/words-model.ts';

export const BACKUP_APP = 'dil-koprusu';
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

export interface Backup {
  app: typeof BACKUP_APP;
  version: 1;
  createdAt: string;
  data: Partial<Record<(typeof APP_STORAGE_KEYS)[number], string>>;
}

/** This device's saved data (raw text of each key that exists). */
export function readAll(store: KeyStore): Backup['data'] {
  const data: Backup['data'] = {};
  for (const key of APP_STORAGE_KEYS) {
    const raw = store.getItem(key);
    if (raw !== null) data[key] = raw;
  }
  return data;
}

export function makeBackup(store: KeyStore, now: Date): string {
  const backup: Backup = { app: BACKUP_APP, version: 1, createdAt: now.toISOString(), data: readAll(store) };
  return JSON.stringify(backup);
}

const pad = (n: number) => String(n).padStart(2, '0');
export function backupFileName(now: Date): string {
  return `dil-koprusu-yedek-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

export type ParsedBackup = { ok: true; backup: Backup } | { ok: false; reason: 'too-big' | 'not-backup' | 'empty' };

/** Reads a chosen file's text. Only a Dil Köprüsü backup with known keys and string values is accepted. */
export function parseBackup(text: string, bytes = new TextEncoder().encode(text).length): ParsedBackup {
  if (bytes > MAX_BACKUP_BYTES) return { ok: false, reason: 'too-big' };
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'not-backup' };
  }
  if (!v || typeof v !== 'object' || Array.isArray(v)) return { ok: false, reason: 'not-backup' };
  const b = v as Record<string, unknown>;
  if (b.app !== BACKUP_APP || b.version !== 1 || typeof b.createdAt !== 'string' || Number.isNaN(Date.parse(b.createdAt))) return { ok: false, reason: 'not-backup' };
  const data = b.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, reason: 'not-backup' };
  const keys = Object.keys(data);
  if (!keys.every((k) => (APP_STORAGE_KEYS as readonly string[]).includes(k) && typeof (data as Record<string, unknown>)[k] === 'string')) {
    return { ok: false, reason: 'not-backup' };
  }
  if (!keys.length) return { ok: false, reason: 'empty' };
  return { ok: true, backup: { app: BACKUP_APP, version: 1, createdAt: b.createdAt, data: data as Backup['data'] } };
}

/** What a set of saved data holds, in real numbers (only parts that have something). */
export function summaryOf(data: Backup['data']): string[] {
  const out: string[] = [];
  const profile = parseProfile(data[PROFILE_KEY] ?? null).profile;
  const level = profile?.languages.en?.level;
  if (level) out.push(`seviyen (${level})`);
  const n = (count: number, text: string) => count && out.push(`${count} ${text}`);
  n(Object.keys(parseGrammar(data[GRAMMAR_KEY] ?? null).progress.topics).length, 'dil bilgisi sonucu');
  n(Object.keys(parseReading(data[READING_KEY] ?? null).progress.chapters).length, 'okunan bölüm');
  n(Object.keys(parseListening(data[LISTENING_KEY] ?? null).progress.tracks).length, 'dinleme');
  const speaking = parseSpeaking(data[SPEAKING_KEY] ?? null).progress;
  n(Object.keys(speaking.shadow).length, 'gölge konuşma');
  n(Object.keys(speaking.tasks).length, 'konuşma görevi');
  n(Object.keys(parseWriting(data[WRITING_KEY] ?? null).progress.tasks).length, 'yazma görevi');
  n(Object.keys(parseWords(data[WORDS_KEY] ?? null).progress.cards).length, 'kelime');
  if (!out.length && profile) out.push('dil seçimin');
  return out;
}

/** Replaces this device's Dil Köprüsü data with the backup. On any refused write the data before is put back. */
export function restoreBackup(store: KeyStore, backup: Backup): boolean {
  const before = readAll(store);
  try {
    for (const key of APP_STORAGE_KEYS) store.removeItem(key);
    for (const key of APP_STORAGE_KEYS) {
      const raw = backup.data[key];
      if (raw !== undefined) store.setItem(key, raw);
    }
    return true;
  } catch {
    try {
      for (const key of APP_STORAGE_KEYS) store.removeItem(key);
      for (const key of APP_STORAGE_KEYS) {
        const raw = before[key];
        if (raw !== undefined) store.setItem(key, raw);
      }
    } catch {
      /* the browser refuses every write: nothing more can be done */
    }
    return false;
  }
}

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
/** "2026-12-20T…" → "20 Aralık 2026" (local time). */
export function backupDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
