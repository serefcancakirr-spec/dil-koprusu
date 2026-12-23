// Stage D6a: every "30 saniye konuş" task by language (English A1–A2 in D6a, B1–B2 in D6b, C1 in D6c). German comes only after
// a German teacher's check. Shadowing uses the listening tracks (src/listening/listening.ts), so it covers every level.
import { LEVELS, type LanguageId, type Level } from '../languages.ts';
import { listeningLevels } from '../listening/listening.ts';
import { EN_A1_SPEAKING } from './en-a1-speaking.ts';
import { EN_A2_SPEAKING } from './en-a2-speaking.ts';
import { EN_B1_SPEAKING } from './en-b1-speaking.ts';
import { EN_B2_SPEAKING } from './en-b2-speaking.ts';
import { EN_C1_SPEAKING } from './en-c1-speaking.ts';
import type { SpeakingTask } from './speaking-types.ts';

export const SPEAKING: Record<LanguageId, SpeakingTask[]> = {
  en: [...EN_A1_SPEAKING, ...EN_A2_SPEAKING, ...EN_B1_SPEAKING, ...EN_B2_SPEAKING, ...EN_C1_SPEAKING],
  de: [],
};

export function tasksOf(language: LanguageId, level: Level): SpeakingTask[] {
  return SPEAKING[language].filter((t) => t.level === level);
}

export function taskLevels(language: LanguageId): Level[] {
  return LEVELS.filter((l) => SPEAKING[language].some((t) => t.level === l));
}

/** Levels of the speaking page: every level with listening tracks to shadow. */
export function speakingLevels(language: LanguageId): Level[] {
  return listeningLevels(language);
}

/** The learner's level, or the highest speaking level below it, or the first one. */
export function defaultSpeakingLevel(language: LanguageId, level: Level | undefined): Level | undefined {
  const levels = speakingLevels(language);
  if (!levels.length) return undefined;
  if (!level) return levels[0];
  const below = levels.filter((l) => LEVELS.indexOf(l) <= LEVELS.indexOf(level));
  return below.length ? below[below.length - 1] : levels[0];
}

export function taskById(id: string): SpeakingTask | undefined {
  for (const list of Object.values(SPEAKING)) {
    const task = list.find((t) => t.id === id);
    if (task) return task;
  }
  return undefined;
}
