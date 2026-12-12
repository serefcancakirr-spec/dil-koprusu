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

export interface Topic extends Omit<SourceTopic, 'exercises'> {
  exercises: Exercise[];
}

export const GAP_INSTRUCTION = 'Boşluğa en uygun seçeneği seç.';
export const WHICH_INSTRUCTION = 'Dört cümleden doğru olanı seç.';

/** Puts the correct option of question i at position (seed + 3i + 1) mod 4; the wrong ones keep their order. */
export function arrangeTopic(topic: SourceTopic, seed: number): Topic {
  return {
    ...topic,
    exercises: topic.exercises.map((ex, i) => {
      const answer = (seed + i * 3 + 1) % 4;
      const wrong = ex.options.slice(1);
      const options = [...wrong.slice(0, answer), ex.options[0], ...wrong.slice(answer)] as SourceExercise['options'];
      return { ...ex, options, answer };
    }),
  };
}
