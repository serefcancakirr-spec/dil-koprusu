// Grammar progress on this device, saved under `dil-koprusu:grammar:v1` (teacher approved, Stage D3a).
// Written only when a topic's 5 practice questions are finished: per topic the last number of correct answers,
// the number of questions and the local date. An unreadable value is never overwritten. Pure, tested in tests/model.
import { GRAMMAR_KEY } from '../storage-keys.ts';
import type { KeyStore } from '../profile/profile-model.ts';

export interface TopicResult {
  /** Correct answers in the last finished practice. */
  correct: number;
  /** Questions in that practice. */
  total: number;
  /** Local date, YYYY-MM-DD. */
  date: string;
}

export interface GrammarProgress {
  version: 1;
  topics: Record<string, TopicResult>;
}

export interface GrammarState {
  status: 'empty' | 'ok' | 'unreadable';
  progress: GrammarProgress;
}

const EMPTY: GrammarProgress = { version: 1, topics: {} };
const TOPIC_ID = /^[a-z]{2}-[a-c][12]-[a-z0-9-]+$/;

function isResult(v: unknown): v is TopicResult {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const r = v as Record<string, unknown>;
  if (Object.keys(r).sort().join() !== 'correct,date,total') return false;
  const { correct, total, date } = r;
  return Number.isInteger(total) && (total as number) >= 1 && (total as number) <= 20
    && Number.isInteger(correct) && (correct as number) >= 0 && (correct as number) <= (total as number)
    && typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
}

/** Anything that is not exactly our shape counts as unreadable (and is left alone). */
export function parseGrammar(raw: string | null): GrammarState {
  if (raw === null) return { status: 'empty', progress: EMPTY };
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (!v || typeof v !== 'object' || v.version !== 1) return { status: 'unreadable', progress: EMPTY };
    const topics = v.topics as Record<string, unknown> | undefined;
    if (!topics || typeof topics !== 'object' || Array.isArray(topics)) return { status: 'unreadable', progress: EMPTY };
    for (const [id, result] of Object.entries(topics)) {
      if (!TOPIC_ID.test(id) || !isResult(result)) return { status: 'unreadable', progress: EMPTY };
    }
    return { status: 'ok', progress: { version: 1, topics: topics as Record<string, TopicResult> } };
  } catch {
    return { status: 'unreadable', progress: EMPTY };
  }
}

export function loadGrammar(store: KeyStore | null): GrammarState {
  if (!store) return { status: 'empty', progress: EMPTY };
  try {
    return parseGrammar(store.getItem(GRAMMAR_KEY));
  } catch {
    return { status: 'unreadable', progress: EMPTY };
  }
}

/** Records a finished practice (replaces that topic's earlier result). Unreadable saved data: kept in memory only. */
export function recordTopic(store: KeyStore | null, current: GrammarState, id: string, result: TopicResult): GrammarState {
  const progress: GrammarProgress = { version: 1, topics: { ...current.progress.topics, [id]: result } };
  if (current.status === 'unreadable') return { status: 'unreadable', progress };
  try {
    store?.setItem(GRAMMAR_KEY, JSON.stringify(progress));
  } catch {
    /* storage full or blocked: the app keeps working for this visit */
  }
  return { status: 'ok', progress };
}

/** How many topics of a list are finished. */
export function doneCount(progress: GrammarProgress, ids: string[]): number {
  return ids.filter((id) => progress.topics[id]).length;
}
