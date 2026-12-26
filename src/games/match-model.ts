// Stage F1a: "Kelime eşleştirme" (teacher: "sınav gibi boğucu, oyun ekleyelim"; samples approved, teacher chose both ways
// to play: two open columns or memory cards). Words come from the glossed words of the level's stories and listening
// tracks (about 200 a level) or from the learner's own deck. A round is 6 words. Nothing is saved: no score, no time,
// no new storage key. Adding a word to the deck uses the deck's own key, only on a tap. Pure, tested.
import type { LanguageId, Level } from '../languages.ts';
import { STORIES } from '../reading/stories.ts';
import { LISTENING } from '../listening/listening.ts';
import { headword, type Gloss } from '../reading/reading-types.ts';

export type MatchMode = 'columns' | 'memory';
/** A level's words, or the learner's deck. */
export type MatchSource = Level | 'deck';

export interface MatchWord {
  /** The deck card id (`<chapter or track id>:<gloss key>`), so a word can be added to the deck. */
  id: string;
  word: string;
  tr: string;
}

export const ROUND_SIZE = 6;

const norm = (s: string) => s.toLocaleLowerCase('tr').trim();

/** The meaning on a game card: without notes in brackets, and only the first meaning when the whole is long. */
export function shortMeaning(tr: string): string {
  const plain = tr.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
  const text = plain || tr;
  return text.length > 24 ? text.split(/[,;]/)[0].trim() : text;
}

/** A gloss as a game word. */
export function matchWord(id: string, key: string, gloss: Gloss): MatchWord {
  return { id, word: headword(key, gloss), tr: shortMeaning(gloss.tr) };
}

function fromGlosses(sourceId: string, glosses: Record<string, Gloss>): MatchWord[] {
  return Object.entries(glosses).map(([key, gloss]) => matchWord(`${sourceId}:${key}`, key, gloss));
}

/** One entry per headword (the first one found keeps its id). */
export function uniqueWords(words: MatchWord[]): MatchWord[] {
  const seen = new Set<string>();
  return words.filter((w) => {
    const k = norm(w.word);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** The glossed words of a level's stories and listening tracks. */
export function levelWords(language: LanguageId, level: Level): MatchWord[] {
  const story = STORIES[language].filter((s) => s.level === level).flatMap((s) => s.chapters.flatMap((c) => fromGlosses(c.id, c.glosses)));
  const listening = LISTENING[language].filter((t) => t.level === level).flatMap((t) => fromGlosses(t.id, t.glosses));
  return uniqueWords([...story, ...listening]);
}

/** A small seeded random number generator (mulberry32), so a round can be tested. */
export function randomOf(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Six words with six different Turkish meanings (fewer only if the pool is smaller). */
export function pickRound(pool: MatchWord[], seed: number, size = ROUND_SIZE): MatchWord[] {
  const random = randomOf(seed);
  const round: MatchWord[] = [];
  const meanings = new Set<string>();
  for (const w of shuffled(uniqueWords(pool), random)) {
    if (meanings.has(norm(w.tr))) continue;
    meanings.add(norm(w.tr));
    round.push(w);
    if (round.length === size) break;
  }
  return round;
}

/** Columns: the English words in one order, the meanings in another. */
export function columnsOf(round: MatchWord[], seed: number): { left: MatchWord[]; right: MatchWord[] } {
  const random = randomOf(seed ^ 0x5bd1e995);
  const left = shuffled(round, random);
  let right = shuffled(round, random);
  // The meanings should not sit in the same order as the words.
  if (round.length > 1 && right.every((w, i) => w.id === left[i].id)) right = [...right.slice(1), right[0]];
  return { left, right };
}

export interface MemoryCard {
  /** `<word id>|en` or `<word id>|tr`. */
  key: string;
  wordId: string;
  side: 'en' | 'tr';
  text: string;
}

/** Memory: 12 cards (each word and its meaning), shuffled. */
export function memoryCards(round: MatchWord[], seed: number): MemoryCard[] {
  const cards = round.flatMap((w): MemoryCard[] => [
    { key: `${w.id}|en`, wordId: w.id, side: 'en', text: w.word },
    { key: `${w.id}|tr`, wordId: w.id, side: 'tr', text: w.tr },
  ]);
  return shuffled(cards, randomOf(seed ^ 0x9e3779b9));
}

/** Two picks match when they are the word and its meaning. */
export function isPair(a: { wordId: string; side: 'en' | 'tr' }, b: { wordId: string; side: 'en' | 'tr' }): boolean {
  return a.wordId === b.wordId && a.side !== b.side;
}

/** The deck can be played when it has at least a full round of different words. */
export function deckPlayable(deck: MatchWord[]): boolean {
  return pickRound(deck, 1).length >= ROUND_SIZE;
}

export const MODE_NAMES: Record<MatchMode, string> = { columns: 'İki sütun', memory: 'Hafıza kartları' };
