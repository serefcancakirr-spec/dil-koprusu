// All grammar topics by language. Stage D3a: English A1 and A2 (10 + 10), D3b: B1 and B2 (10 + 10), D3c: C1 (10); E1: 5 more questions each. German grammar comes after a German teacher's check.
import type { LanguageId, Level } from '../languages.ts';
import { EN_A1 } from './en-a1.ts';
import { EN_A2 } from './en-a2.ts';
import { EN_B1 } from './en-b1.ts';
import { EN_B2 } from './en-b2.ts';
import { EN_C1 } from './en-c1.ts';
import { EN_A1_MORE } from './en-a1-more.ts';
import { EN_A2_MORE } from './en-a2-more.ts';
import { EN_B1_MORE } from './en-b1-more.ts';
import { EN_B2_MORE } from './en-b2-more.ts';
import { EN_C1_MORE } from './en-c1-more.ts';
import { arrangeTopic, type SourceExercise, type Topic } from './grammar-types.ts';

/** Stage E1: "Alıştırma 2" questions by topic id. */
export const MORE: Record<string, SourceExercise[]> = { ...EN_A1_MORE, ...EN_A2_MORE, ...EN_B1_MORE, ...EN_B2_MORE, ...EN_C1_MORE };

export const GRAMMAR: Record<LanguageId, Topic[]> = {
  en: [...EN_A1, ...EN_A2, ...EN_B1, ...EN_B2, ...EN_C1].map((topic, i) => arrangeTopic(topic, i, MORE[topic.id])),
  de: [],
};

/** Levels that have topics for a language, in order. */
export function grammarLevels(language: LanguageId): Level[] {
  const levels: Level[] = [];
  for (const topic of GRAMMAR[language]) if (!levels.includes(topic.level)) levels.push(topic.level);
  return levels;
}

export function topicsOf(language: LanguageId, level: Level): Topic[] {
  return GRAMMAR[language].filter((topic) => topic.level === level);
}

export function topicById(id: string): Topic | undefined {
  return Object.values(GRAMMAR).flat().find((topic) => topic.id === id);
}

/** The tab that opens first: the learner's level if it has topics, otherwise the highest level below it, otherwise the first. */
export function defaultGrammarLevel(language: LanguageId, level: Level | undefined): Level | undefined {
  const levels = grammarLevels(language);
  if (!levels.length) return undefined;
  if (!level) return levels[0];
  const order = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const below = levels.filter((l) => order.indexOf(l) <= order.indexOf(level));
  return below.length ? below[below.length - 1] : levels[0];
}
