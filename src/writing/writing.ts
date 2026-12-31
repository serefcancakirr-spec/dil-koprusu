// Stage H4: every writing task by language (English A1–C1, 6 per level). German comes only after a German teacher's check.
import { LEVELS, type LanguageId, type Level } from '../languages.ts';
import { EN_A1_WRITING } from './en-a1-writing.ts';
import { EN_A2_WRITING } from './en-a2-writing.ts';
import { EN_B1_WRITING } from './en-b1-writing.ts';
import { EN_B2_WRITING } from './en-b2-writing.ts';
import { EN_C1_WRITING } from './en-c1-writing.ts';
import type { WritingTask } from './writing-types.ts';

export const WRITING: Record<LanguageId, WritingTask[]> = {
  en: [...EN_A1_WRITING, ...EN_A2_WRITING, ...EN_B1_WRITING, ...EN_B2_WRITING, ...EN_C1_WRITING],
  de: [],
};

export function writingOf(language: LanguageId, level: Level): WritingTask[] {
  return WRITING[language].filter((t) => t.level === level);
}

export function writingLevels(language: LanguageId): Level[] {
  return LEVELS.filter((l) => WRITING[language].some((t) => t.level === l));
}

/** The learner's level, or the highest writing level below it, or the first one. */
export function defaultWritingLevel(language: LanguageId, level: Level | undefined): Level | undefined {
  const levels = writingLevels(language);
  if (!levels.length) return undefined;
  if (!level) return levels[0];
  const below = levels.filter((l) => LEVELS.indexOf(l) <= LEVELS.indexOf(level));
  return below.length ? below[below.length - 1] : levels[0];
}

export function writingById(id: string): WritingTask | undefined {
  for (const list of Object.values(WRITING)) {
    const found = list.find((t) => t.id === id);
    if (found) return found;
  }
  return undefined;
}
