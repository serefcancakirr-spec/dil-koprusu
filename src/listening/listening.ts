// Stages D5a–D5c: every listening track by language (English A1–C1). German comes only after a German teacher's check.
import { LEVELS, type LanguageId, type Level } from '../languages.ts';
import { EN_A1_LISTENING } from './en-a1-listening.ts';
import { EN_A2_LISTENING } from './en-a2-listening.ts';
import { EN_B1_LISTENING } from './en-b1-listening.ts';
import { EN_B2_LISTENING } from './en-b2-listening.ts';
import { EN_C1_LISTENING } from './en-c1-listening.ts';
import { EN_A1_LISTENING_MORE } from './en-a1-listening-more.ts';
import { EN_A2_LISTENING_MORE } from './en-a2-listening-more.ts';
import { EN_B1_LISTENING_MORE } from './en-b1-listening-more.ts';
import { EN_B2_LISTENING_MORE } from './en-b2-listening-more.ts';
import { EN_C1_LISTENING_MORE } from './en-c1-listening-more.ts';
import { EN_LISTENING_MORE_A1_B1 } from './en-questions-more-a1-b1.ts';
import { EN_LISTENING_MORE_B2_C1 } from './en-questions-more-b2-c1.ts';
import { arrangeTrack, type SourceTrack, type Speed, type Track } from './listening-types.ts';
import type { SourceExercise } from '../grammar/grammar-types.ts';

/** Stage E8: three more questions per track (E8a: A1–B1, E8b: B2–C1), after the three older ones; the older answer places stay the same. */
export const MORE_QUESTIONS: Record<string, SourceExercise[]> = { ...EN_LISTENING_MORE_A1_B1, ...EN_LISTENING_MORE_B2_C1 };

function arrangeAll(tracks: SourceTrack[]): Track[] {
  const count: Partial<Record<Level, number>> = {};
  return tracks.map((t, seed) => {
    count[t.level] = (count[t.level] ?? 0) + 1;
    return arrangeTrack({ ...t, questions: [...t.questions, ...(MORE_QUESTIONS[t.id] ?? [])] }, seed, count[t.level]!);
  });
}

export const LISTENING: Record<LanguageId, Track[]> = {
  // Stage E3 tracks come after the C1 tracks so the answer places of the older tracks stay the same.
  en: arrangeAll([
    ...EN_A1_LISTENING, ...EN_A2_LISTENING, ...EN_B1_LISTENING, ...EN_B2_LISTENING, ...EN_C1_LISTENING,
    ...EN_A1_LISTENING_MORE, ...EN_A2_LISTENING_MORE, ...EN_B1_LISTENING_MORE, ...EN_B2_LISTENING_MORE, ...EN_C1_LISTENING_MORE,
  ]),
  de: [],
};

/** Kokoro speed of the two recordings per level (teacher approved the A1 and A2 samples). */
export const SPEEDS: Record<Level, Record<Speed, number>> = {
  A1: { slow: 0.75, natural: 0.92 },
  A2: { slow: 0.8, natural: 0.97 },
  B1: { slow: 0.85, natural: 1 },
  B2: { slow: 0.9, natural: 1 },
  C1: { slow: 0.9, natural: 1.05 },
};

/** The speed a track opens with: slow at A1–A2, natural from B1. Not saved. */
export function defaultSpeed(level: Level): Speed {
  return level === 'A1' || level === 'A2' ? 'slow' : 'natural';
}

export function listeningLevels(language: LanguageId): Level[] {
  return LEVELS.filter((l) => LISTENING[language].some((t) => t.level === l));
}

export function tracksOf(language: LanguageId, level: Level): Track[] {
  return LISTENING[language].filter((t) => t.level === level);
}

/** The learner's level, or the highest level with tracks below it, or the first level with tracks. */
export function defaultListeningLevel(language: LanguageId, level: Level | undefined): Level | undefined {
  const levels = listeningLevels(language);
  if (!levels.length) return undefined;
  if (!level) return levels[0];
  const below = levels.filter((l) => LEVELS.indexOf(l) <= LEVELS.indexOf(level));
  return below.length ? below[below.length - 1] : levels[0];
}

export function trackById(id: string): Track | undefined {
  for (const list of Object.values(LISTENING)) {
    const track = list.find((t) => t.id === id);
    if (track) return track;
  }
  return undefined;
}
