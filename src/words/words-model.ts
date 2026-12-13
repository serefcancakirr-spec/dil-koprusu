// The word deck ("Kelime destem"), saved under `dil-koprusu:words:v1` (teacher approved, Stage D4a).
// A card is a glossed word from a story (`<chapter id>:<key>`), added only when the learner taps "Desteme ekle".
// "Biliyorum" brings it back after 1, 3, 7, 14, then every 30 days; "Tekrar göster" keeps it for today.
// At most 20 reviews a day. Written only on a learner's tap. An unreadable value is never overwritten. Pure, tested.
import { WORDS_KEY } from '../storage-keys.ts';
import type { KeyStore } from '../profile/profile-model.ts';
import { addDay, isDate, plusDays } from './week.ts';

export const INTERVALS = [1, 3, 7, 14, 30] as const;
export const DAILY_LIMIT = 20;

export interface DeckCard {
  /** Local date the card was added. */
  added: string;
  /** Local date of the next review. */
  due: string;
  /** How many "Biliyorum" in a row (0 after "Tekrar göster"). */
  step: number;
}

export interface WordsProgress {
  version: 1;
  cards: Record<string, DeckCard>;
  /** Reviews (answers) on `date`. */
  reviews: { date: string; count: number };
  /** Local dates with at least one review (newest 14 kept), for the weekly view. */
  days: string[];
}

export interface WordsState {
  status: 'empty' | 'ok' | 'unreadable';
  progress: WordsProgress;
}

const EMPTY: WordsProgress = { version: 1, cards: {}, reviews: { date: '2000-01-01', count: 0 }, days: [] };
const CARD_ID = /^[a-z]{2}-[a-c][12]-[a-z0-9-]+-\d+:[A-Za-z0-9’' -]+$/;

function isCard(v: unknown): v is DeckCard {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const c = v as Record<string, unknown>;
  return Object.keys(c).sort().join() === 'added,due,step' && isDate(c.added) && isDate(c.due)
    && Number.isInteger(c.step) && (c.step as number) >= 0 && (c.step as number) <= 1000;
}

export function parseWords(raw: string | null): WordsState {
  const bad: WordsState = { status: 'unreadable', progress: EMPTY };
  if (raw === null) return { status: 'empty', progress: EMPTY };
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (!v || typeof v !== 'object' || Array.isArray(v) || v.version !== 1) return bad;
    if (Object.keys(v).sort().join() !== 'cards,days,reviews,version') return bad;
    const cards = v.cards as Record<string, unknown>;
    if (!cards || typeof cards !== 'object' || Array.isArray(cards)) return bad;
    for (const [id, card] of Object.entries(cards)) if (!CARD_ID.test(id) || !isCard(card)) return bad;
    const r = v.reviews as Record<string, unknown>;
    if (!r || typeof r !== 'object' || Object.keys(r).sort().join() !== 'count,date' || !isDate(r.date)
      || !Number.isInteger(r.count) || (r.count as number) < 0) return bad;
    if (!Array.isArray(v.days) || !v.days.every(isDate)) return bad;
    return { status: 'ok', progress: v as unknown as WordsProgress };
  } catch {
    return bad;
  }
}

export function loadWords(store: KeyStore | null): WordsState {
  if (!store) return { status: 'empty', progress: EMPTY };
  try {
    return parseWords(store.getItem(WORDS_KEY));
  } catch {
    return { status: 'unreadable', progress: EMPTY };
  }
}

function save(store: KeyStore | null, current: WordsState, progress: WordsProgress): WordsState {
  if (current.status === 'unreadable') return { status: 'unreadable', progress };
  try {
    store?.setItem(WORDS_KEY, JSON.stringify(progress));
  } catch {
    /* storage full or blocked: the app keeps working for this visit */
  }
  return { status: 'ok', progress };
}

/** Adds a card (due today). Adding an existing card changes nothing. */
export function addCard(store: KeyStore | null, current: WordsState, id: string, today: string): WordsState {
  if (current.progress.cards[id]) return current;
  const progress = { ...current.progress, cards: { ...current.progress.cards, [id]: { added: today, due: today, step: 0 } } };
  return save(store, current, progress);
}

/** Reviews used today. */
export function reviewsToday(progress: WordsProgress, today: string): number {
  return progress.reviews.date === today ? progress.reviews.count : 0;
}

/** One answer: "Biliyorum" (known) or "Tekrar göster". Does nothing when the daily limit is reached. */
export function answerCard(store: KeyStore | null, current: WordsState, id: string, known: boolean, today: string): WordsState {
  const card = current.progress.cards[id];
  const used = reviewsToday(current.progress, today);
  if (!card || used >= DAILY_LIMIT) return current;
  const next: DeckCard = known
    ? { ...card, step: card.step + 1, due: plusDays(today, INTERVALS[Math.min(card.step, INTERVALS.length - 1)]) }
    : { ...card, step: 0, due: today };
  const progress: WordsProgress = {
    version: 1,
    cards: { ...current.progress.cards, [id]: next },
    reviews: { date: today, count: used + 1 },
    days: addDay(current.progress.days, today),
  };
  return save(store, current, progress);
}

/** Cards due today or earlier, oldest due first (then oldest added), among the ids `known` accepts. */
export function dueCards(progress: WordsProgress, today: string, known: (id: string) => boolean = () => true): string[] {
  return Object.entries(progress.cards)
    .filter(([id, c]) => c.due <= today && known(id))
    .sort(([a, x], [b, y]) => x.due.localeCompare(y.due) || x.added.localeCompare(y.added) || a.localeCompare(b))
    .map(([id]) => id);
}

/** The next review date after today, if any card waits. */
export function nextDue(progress: WordsProgress, today: string, known: (id: string) => boolean = () => true): string | undefined {
  return Object.entries(progress.cards)
    .filter(([id, c]) => c.due > today && known(id))
    .map(([, c]) => c.due)
    .sort()[0];
}
