// Stage D4a: every story by language. German stories come only after a German teacher's check.
import { LEVELS, type LanguageId, type Level } from '../languages.ts';
import { EN_A1_STORIES } from './en-a1-stories.ts';
import { EN_A2_STORIES } from './en-a2-stories.ts';
import { EN_B1_STORIES } from './en-b1-stories.ts';
import { EN_B2_STORIES } from './en-b2-stories.ts';
import { EN_C1_STORIES } from './en-c1-stories.ts';
import { arrangeStory, type Chapter, type Gloss, type SourceStory, type Story } from './reading-types.ts';

function arrangeAll(stories: SourceStory[]): Story[] {
  let seed = 0;
  return stories.map((story) => {
    const arranged = arrangeStory(story, seed);
    seed += story.chapters.length;
    return arranged;
  });
}

export const STORIES: Record<LanguageId, Story[]> = {
  en: arrangeAll([...EN_A1_STORIES, ...EN_A2_STORIES, ...EN_B1_STORIES, ...EN_B2_STORIES, ...EN_C1_STORIES]),
  de: [],
};

export function readingLevels(language: LanguageId): Level[] {
  return LEVELS.filter((l) => STORIES[language].some((s) => s.level === l));
}

export function storiesOf(language: LanguageId, level: Level): Story[] {
  return STORIES[language].filter((s) => s.level === level);
}

/** The learner's level, or the highest level with stories below it, or the first level with stories. */
export function defaultReadingLevel(language: LanguageId, level: Level | undefined): Level | undefined {
  const levels = readingLevels(language);
  if (!levels.length) return undefined;
  if (!level) return levels[0];
  const below = levels.filter((l) => LEVELS.indexOf(l) <= LEVELS.indexOf(level));
  return below.length ? below[below.length - 1] : levels[0];
}

export function chapterById(id: string): { story: Story; chapter: Chapter } | undefined {
  for (const list of Object.values(STORIES)) {
    for (const story of list) {
      const chapter = story.chapters.find((c) => c.id === id);
      if (chapter) return { story, chapter };
    }
  }
  return undefined;
}

export interface CardInfo {
  id: string;
  key: string;
  gloss: Gloss;
  story: Story;
  chapter: Chapter;
}

/** A deck card id is `<chapter id>:<gloss key>`. */
export function cardId(chapterId: string, key: string): string {
  return `${chapterId}:${key}`;
}

export function cardInfo(id: string): CardInfo | undefined {
  const at = id.indexOf(':');
  if (at < 0) return undefined;
  const found = chapterById(id.slice(0, at));
  const key = id.slice(at + 1);
  const gloss = found?.chapter.glosses[key];
  return found && gloss ? { id, key, gloss, ...found } : undefined;
}
