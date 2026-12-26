// Grammar topics (Stage D3). Short Turkish explanation + 5 practice questions per topic.
// In the source, options[0] is the correct answer; `arrangeTopic` moves it so answers spread over A–D.
import type { Level } from '../languages.ts';

/** A question is either a gap to fill ("… ____ …") or "Hangi cümle doğru?" with four English sentences. */
export const WHICH = 'Hangi cümle doğru?';

export interface SourceExercise {
  prompt: string;
  /** options[0] is correct. */
  options: [string, string, string, string];
  /** Turkish, why the answer is right (and why a typical wrong one is wrong). */
  explanation: string;
}

export interface Exercise extends SourceExercise {
  /** Index of the correct option after arranging. */
  answer: number;
}

export interface SourceTopic {
  /** `<language>-<level>-<name>`, e.g. en-a1-be. Saved in dil-koprusu:grammar:v1, never rename. */
  id: string;
  level: Level;
  title: string;
  /** One short line under the title in the topic list. */
  hint: string;
  /** "Ne zaman?" in Turkish. `**bold**` is allowed. */
  when: string;
  table: { head: string[]; rows: string[][] };
  /** [English sentence, Turkish meaning]. */
  examples: [string, string][];
  /** The "Dikkat!" box (Turkish, `**bold**` allowed). */
  warning: string;
  exercises: SourceExercise[];
}

/** Stage E6: four more examples for a topic and its explanation in English (rows only where the Turkish table has Turkish words). */
export interface TopicExtra {
  examples: [string, string][];
  en?: { when: string; head: string[]; rows?: string[][]; warning: string };
}

/** The explanation in English ("Türkçe | English" on the topic page, Stage E6). */
export interface EnglishExplanation {
  when: string;
  table: { head: string[]; rows: string[][] };
  warning: string;
}

export interface Topic extends Omit<SourceTopic, 'exercises'> {
  exercises: Exercise[];
  /** Stage E6: the explanation in English (topics without it show only Turkish). */
  en?: EnglishExplanation;
  /** Stage E1: "Alıştırma 2", five more questions (empty for a topic without them). */
  more: Exercise[];
}

/** Which practice of a topic: 1 = the first five questions, 2 = the five added in Stage E1. */
export type Part = 1 | 2;

export const GAP_INSTRUCTION = 'Boşluğa en uygun seçeneği seç.';
export const WHICH_INSTRUCTION = 'Dört cümleden doğru olanı seç.';

/** Puts the correct option of question i at position (seed + 3i + 1) mod 4; the wrong ones keep their order.
 *  Questions of "Alıştırma 2" go on counting (i = 5…9), so the first five keep their places. */
function arrange(list: SourceExercise[], seed: number, from: number): Exercise[] {
  return list.map((ex, k) => {
    const answer = (seed + (from + k) * 3 + 1) % 4;
    const wrong = ex.options.slice(1);
    const options = [...wrong.slice(0, answer), ex.options[0], ...wrong.slice(answer)] as SourceExercise['options'];
    return { ...ex, options, answer };
  });
}

export function arrangeTopic(topic: SourceTopic, seed: number, more: SourceExercise[] = []): Topic {
  return { ...topic, exercises: arrange(topic.exercises, seed, 0), more: arrange(more, seed, topic.exercises.length) };
}

/** The topic as one practice sees it: only that practice's questions. */
export function practiceOf(topic: Topic, part: Part): Topic {
  return part === 2 && topic.more.length ? { ...topic, exercises: topic.more } : topic;
}
