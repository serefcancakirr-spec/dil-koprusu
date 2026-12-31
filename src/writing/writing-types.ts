// Stage H4: writing without AI (teacher chose 1A = its own "Yazma" part, 2A = only the finish date is saved, 3A = 6 tasks
// per level). A Turkish task, English helper phrases, a word range, "Kontrol et" (only what can be counted: words, helper
// phrases used, capital letters and end punctuation; no score), "Kendine sor" (3 ticks, not saved) and a model text that
// opens only after the learner's own try. What the learner writes stays on the page: never saved, never sent. Pure, tested.
import type { Level } from '../languages.ts';

export interface WritingTask {
  /** `<language>-<level>-write-<n>`; saved (progress), never rename. */
  id: string;
  level: Level;
  /** Turkish title, e.g. "Hafta sonu planım". */
  title: string;
  icon: string;
  /** Text type shown on the list, e.g. "Mesaj", "E-posta". */
  kind: string;
  /** Turkish task. */
  task: string;
  /** English helper phrases ("…" = the learner's own words). */
  phrases: string[];
  /** "Kendine sor": three Turkish questions for this task (ticks are not saved). */
  selfCheck: [string, string, string];
  /** The model text (in the word range of the level). */
  model: string;
}

/** Words to write at each level (approved with the samples). */
export const WORD_RANGE: Record<Level, [number, number]> = { A1: [25, 40], A2: [40, 60], B1: [70, 100], B2: [100, 130], C1: [120, 160] };

/** Words with at least one letter ("10-B" is not a word, "I'm" is one). */
export function wordCount(text: string): number {
  return text.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
}

const fold = (s: string) => s.toLowerCase().replace(/[’‘`]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();

/** The fixed parts of a helper phrase: "I’m … years old." → ["i'm", "years old"]. */
export function phraseParts(phrase: string): string[] {
  return phrase.split('…').map(fold).filter(Boolean);
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Helper phrases found in the text: their fixed parts in order, with one to twelve of the learner's words where "…" is
 * (letter case, punctuation and ’/' ignored; whole words only). */
export function phrasesUsed(text: string, phrases: string[]): string[] {
  const t = ` ${fold(text)} `;
  return phrases.filter((p) => {
    const parts = phraseParts(p);
    if (!parts.length) return false;
    return new RegExp(` ${parts.map(escape).join('(?: \\S+){1,12} ')} `, 'u').test(t);
  });
}

export interface SentenceCheck {
  /** Sentences checked (greeting and closing lines ending with a comma and short signature lines are left out). */
  sentences: number;
  /** Sentences that start with a small letter (their first words). */
  noCapital: string[];
  /** Sentences without . ! ? at the end (their last words). */
  noEnd: string[];
}

export function checkSentences(text: string): SentenceCheck {
  const result: SentenceCheck = { sentences: 0, noCapital: [], noEnd: [] };
  for (const raw of text.split(/\n+/)) {
    const line = raw.trim();
    if (!line) continue;
    // Greeting, closing and signature lines: "Dear Mr and Mrs Walker," "Yours sincerely," "Deniz Kaya, 10-B"
    if ((wordCount(line) <= 4 && !/[.!?]["”’)]?$/.test(line)) || (wordCount(line) <= 6 && line.endsWith(','))) continue;
    const parts = line.match(/[^.!?]+(?:[.!?]+["”’)]?|$)/g) ?? [];
    for (const part of parts) {
      const s = part.trim();
      if (!/\p{L}/u.test(s)) continue;
      result.sentences += 1;
      const first = s.match(/\p{L}/u)?.[0] ?? '';
      const words = s.split(/\s+/);
      if (/^[^\p{L}\p{N}]*\p{Ll}/u.test(s) && first !== first.toUpperCase()) result.noCapital.push(words[0]);
      if (!/[.!?]["”’)]?$/.test(s)) result.noEnd.push(words[words.length - 1]);
    }
  }
  return result;
}

export interface WritingCheck {
  words: number;
  range: [number, number];
  length: 'short' | 'ok' | 'long';
  used: string[];
  sentences: SentenceCheck;
}

export function checkWriting(text: string, task: Pick<WritingTask, 'level' | 'phrases'>): WritingCheck {
  const words = wordCount(text);
  const range = WORD_RANGE[task.level];
  return {
    words,
    range,
    length: words < range[0] ? 'short' : words > range[1] ? 'long' : 'ok',
    used: phrasesUsed(text, task.phrases),
    sentences: checkSentences(text),
  };
}
