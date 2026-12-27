// Stage F2: "Dinle ve yaz" (samples approved; teacher chose 1B = a glossed word when the sentence has one, otherwise
// another meaningful word, and 2A = one missing word per sentence). Sentences come from the listening recordings: each
// sentence has its [start, end] in TIMINGS, so only that sentence plays (no new recordings). A round is 5 sentences
// from 5 different recordings. Nothing is saved. Pure, tested.
import type { LanguageId, Level } from '../languages.ts';
import { LISTENING } from '../listening/listening.ts';
import { spokenSentences } from '../listening/listening-types.ts';
import { TIMINGS } from '../listening/timings.ts';
import { randomOf, shuffled, shortMeaning } from './match-model.ts';

export interface DictationItem {
  /** `<track id>#<sentence index>`. */
  id: string;
  trackId: string;
  trackTitle: string;
  speaker: string;
  /** The sentence's place in the recording (its timing). */
  index: number;
  /** The sentence around the gap, without [[marks]]. */
  before: string;
  answer: string;
  after: string;
  /** When the missing word is a glossed word: its Turkish meaning and its deck card id. */
  tr?: string;
  cardId?: string;
}

export const DICTATION_ROUND = 5;
const MIN_WORDS = 3;
/** Longer sentences at the higher levels (their speakers talk in longer sentences). */
export const MAX_WORDS: Record<Level, number> = { A1: 12, A2: 14, B1: 16, B2: 18, C1: 20 };

/** Small, very common words never become the gap. */
const COMMON = new Set(`
about above after again also always because been before being both could didn does doing down each even every from
have here into just like more most much must never only other over really same should some such than that their them
then there these they this those through very want well were what when where which while will with would your yours
going thing things yeah okay sure maybe still back come came make made know think said says tell told take took give
something anything everything nothing someone anyone everyone people actually
`.trim().split(/\s+/));

const plain = (text: string) => text.replace(/\[\[([^\]]+)\]\]/g, '$1');
const isWord = (w: string) => /^[a-z]+$/.test(w);

/** The gap of a sentence: its first glossed one-word key, else its longest meaningful word (lower case, 4+ letters). */
export function gapOf(text: string, glossed: Record<string, unknown>): { start: number; word: string; key?: string } | undefined {
  // Positions in the plain sentence.
  const marks: { start: number; word: string }[] = [];
  let shift = 0;
  for (const m of text.matchAll(/\[\[([^\]]+)\]\]/g)) {
    marks.push({ start: m.index! - shift, word: m[1] });
    shift += 4;
  }
  const g = marks.find((m) => isWord(m.word) && m.word.length >= 3 && glossed[m.word]);
  if (g) return { ...g, key: g.word };
  let best: { start: number; word: string } | undefined;
  for (const m of plain(text).matchAll(/[A-Za-z’']+/g)) {
    const w = m[0];
    if (!isWord(w) || w.length < 4 || COMMON.has(w)) continue;
    if (!best || w.length > best.word.length) best = { start: m.index!, word: w };
  }
  return best;
}

/** A level's sentences for the game. */
export function dictationPool(language: LanguageId, level: Level): DictationItem[] {
  return LISTENING[language].filter((t) => t.level === level).flatMap((track) => {
    const spoken = spokenSentences(track);
    const timings = TIMINGS[track.id];
    if (!timings || timings.slow.length !== spoken.length || timings.natural.length !== spoken.length) return [];
    return spoken.flatMap((s, index): DictationItem[] => {
      const text = plain(s.text);
      const words = text.split(/\s+/).length;
      if (words < MIN_WORDS || words > MAX_WORDS[level]) return [];
      const gap = gapOf(s.text, track.glosses);
      if (!gap) return [];
      const gloss = gap.key ? track.glosses[gap.key] : undefined;
      return [{
        id: `${track.id}#${index}`,
        trackId: track.id,
        trackTitle: track.title,
        speaker: s.speaker,
        index,
        before: text.slice(0, gap.start),
        answer: gap.word,
        after: text.slice(gap.start + gap.word.length),
        ...(gloss ? { tr: shortMeaning(gloss.tr), cardId: `${track.id}:${gap.key}` } : {}),
      }];
    });
  });
}

/** Five sentences from five different recordings. */
export function pickDictation(pool: DictationItem[], seed: number, size = DICTATION_ROUND): DictationItem[] {
  const tracks = new Set<string>();
  const round: DictationItem[] = [];
  for (const item of shuffled(pool, randomOf(seed))) {
    if (tracks.has(item.trackId)) continue;
    tracks.add(item.trackId);
    round.push(item);
    if (round.length === size) break;
  }
  return round;
}

/** Lower case, ’ as ', no spaces or end marks around. */
export function normalWord(s: string): string {
  return s.trim().toLocaleLowerCase('en').replace(/[’‘`]/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, '');
}

/** Letters to add, remove, change or swap with the next one to turn a into b. */
export function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      // Two neighbouring letters swapped ("widny") count as one slip.
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

export type Verdict = 'empty' | 'right' | 'close' | 'wrong';

/** Right when equal (case and apostrophe style do not matter); close when one or two letters are off. */
export function checkWord(typed: string, answer: string): Verdict {
  const t = normalWord(typed);
  const a = normalWord(answer);
  if (!t) return 'empty';
  if (t === a) return 'right';
  return editDistance(t, a) <= (a.length >= 6 ? 2 : 1) ? 'close' : 'wrong';
}

/** "İlk harfi göster": the first letter, then one more each time, never the whole word. */
export function hintOf(answer: string, shown: number): string {
  return answer.slice(0, Math.min(shown, answer.length - 1));
}
