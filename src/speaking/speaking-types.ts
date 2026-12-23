// Stage D6a: speaking without AI. "30 saniye konuş" tasks: a Turkish task, English helper phrases and a model answer
// recorded once offline with Kokoro (opens only after the learner's own try). The learner's recordings stay in memory
// on the device and are never uploaded or saved. Pure, tested in tests/model.
import type { Level } from '../languages.ts';
import type { Voice } from '../listening/listening-types.ts';

export interface SpeakingTask {
  /** `<language>-<level>-speak-<n>`; saved (progress), never rename. Model answer `<id>-slow.mp3`, `<id>-natural.mp3`. */
  id: string;
  level: Level;
  /** Turkish title, e.g. "Kendini tanıt". */
  title: string;
  icon: string;
  /** One Turkish line: what to talk about. */
  task: string;
  /** English helper phrases ("…" = the learner's own words). */
  phrases: string[];
  /** The model answer: who speaks it and the text (under 30 seconds at the natural speed). */
  model: { voice: Voice; text: string };
}

/** Seconds of a "30 saniye konuş" recording and the longest shadowing recording. */
export const TASK_SECONDS = 30;
export const SHADOW_SECONDS = 10;

/** "Kendine sor": the same three questions for every task; ticks are not saved. */
export const SELF_CHECK = [
  'Konunun bütün parçalarını söyledim.',
  'Yardımcı ifadelerden en az ikisini kullandım.',
  'Uzun süre durmadan konuşmaya çalıştım.',
] as const;

export function modelWordCount(task: Pick<SpeakingTask, 'model'>): number {
  return task.model.text.split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
}
