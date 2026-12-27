// Stage F1b: "Cümle kur" (samples approved with F1a; nothing saved). Sentences come from the grammar topics' example
// sentences of a level (dialogues with "—" and long sentences are left out). A round is 5 sentences from 5 different
// topics. The learner puts the mixed words in order; the end mark (. ? !) stays fixed. Pure, tested.
import type { LanguageId, Level } from '../languages.ts';
import { topicsOf } from '../grammar/grammar.ts';
import { randomOf, shuffled } from './match-model.ts';

export interface BuildSentence {
  /** `<topic id>#<example index>`. */
  id: string;
  topicId: string;
  topicTitle: string;
  text: string;
  tr: string;
  /** The words in order (punctuation inside the sentence stays on its word). */
  words: string[];
  /** The end mark, or '' when there is none. */
  end: string;
}

export const SENTENCE_ROUND = 5;
const MIN_WORDS = 3;
export const MAX_WORDS: Record<Level, number> = { A1: 8, A2: 9, B1: 10, B2: 11, C1: 12 };

export function splitSentence(text: string): { words: string[]; end: string } {
  const t = text.trim();
  const m = /[.?!]$/.exec(t);
  const end = m ? m[0] : '';
  const body = end ? t.slice(0, -1).trim() : t;
  return { words: body.split(/\s+/).filter(Boolean), end };
}

/** A level's sentences for the game. */
export function sentencePool(language: LanguageId, level: Level): BuildSentence[] {
  return topicsOf(language, level).flatMap((topic) =>
    topic.examples.flatMap(([text, tr], i): BuildSentence[] => {
      if (text.includes('—') || /[.?!].+[.?!]$/.test(text.trim())) return [];
      const { words, end } = splitSentence(text);
      if (words.length < MIN_WORDS || words.length > MAX_WORDS[level]) return [];
      return [{ id: `${topic.id}#${i}`, topicId: topic.id, topicTitle: topic.title, text, tr, words, end }];
    }),
  );
}

/** Five sentences from five different topics (as many as there are, if fewer). */
export function pickSentences(pool: BuildSentence[], seed: number, size = SENTENCE_ROUND): BuildSentence[] {
  const random = randomOf(seed);
  const topics = new Set<string>();
  const round: BuildSentence[] = [];
  for (const s of shuffled(pool, random)) {
    if (topics.has(s.topicId)) continue;
    topics.add(s.topicId);
    round.push(s);
    if (round.length === size) break;
  }
  return round;
}

export interface Chip {
  /** Place in the sentence (unique even when a word is there twice). */
  index: number;
  word: string;
}

/** The words mixed, never in the sentence's own order. */
export function mixedChips(sentence: BuildSentence, seed: number): Chip[] {
  const chips = sentence.words.map((word, index) => ({ index, word }));
  let out = shuffled(chips, randomOf(seed ^ 0x2545f491));
  const same = (c: Chip[]) => c.map((x) => x.word).join(' ') === sentence.words.join(' ');
  if (same(out) && new Set(sentence.words).size > 1) {
    for (let k = 1; k < chips.length && same(out); k += 1) out = [...chips.slice(k), ...chips.slice(0, k)];
  }
  return out;
}

/** Which placed words are in the right place (compared by word, so two "the" can swap). */
export function placesRight(sentence: BuildSentence, placed: string[]): boolean[] {
  return placed.map((w, i) => w === sentence.words[i]);
}

export function isRight(sentence: BuildSentence, placed: string[]): boolean {
  return placed.length === sentence.words.length && placesRight(sentence, placed).every(Boolean);
}
