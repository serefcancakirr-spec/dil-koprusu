// Stage D4a: every story by language. German stories come only after a German teacher's check.
import { LEVELS, type LanguageId, type Level } from '../languages.ts';
import { EN_A1_STORIES } from './en-a1-stories.ts';
import { EN_A2_STORIES } from './en-a2-stories.ts';
import { EN_B1_STORIES } from './en-b1-stories.ts';
import { EN_B2_STORIES } from './en-b2-stories.ts';
import { EN_C1_STORIES } from './en-c1-stories.ts';
import { EN_A1_STORIES_MORE } from './en-a1-stories-more.ts';
import { EN_A2_STORIES_MORE } from './en-a2-stories-more.ts';
import { EN_B1_STORIES_MORE } from './en-b1-stories-more.ts';
import { EN_B2_STORIES_MORE } from './en-b2-stories-more.ts';
import { arrangeStory, sentenceOf, type Chapter, type Gloss, type SourceStory, type Story } from './reading-types.ts';
import { trackById } from '../listening/listening.ts';
import { lineSentences } from '../listening/listening-types.ts';

function arrangeAll(stories: SourceStory[]): Story[] {
  let seed = 0;
  return stories.map((story) => {
    const arranged = arrangeStory(story, seed);
    seed += story.chapters.length;
    return arranged;
  });
}

export const STORIES: Record<LanguageId, Story[]> = {
  // Stage E2 stories come after the C1 stories so the answer places of the older chapters stay the same.
  en: arrangeAll([
    ...EN_A1_STORIES, ...EN_A2_STORIES, ...EN_B1_STORIES, ...EN_B2_STORIES, ...EN_C1_STORIES,
    ...EN_A1_STORIES_MORE, ...EN_A2_STORIES_MORE, ...EN_B1_STORIES_MORE, ...EN_B2_STORIES_MORE,
  ]),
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
  /** Where the word comes from: "The New Neighbour · Bölüm 1" or "Lunch at the Canteen · Dinleme". */
  source: string;
  /** The sentence (with marks) where the word first appears. */
  sentence: string;
  /** Story cards only. */
  story?: Story;
  chapter?: Chapter;
}

/** A deck card id is `<chapter id>:<gloss key>` (Stage D5a: or `<listening track id>:<gloss key>`). */
export function cardId(chapterId: string, key: string): string {
  return `${chapterId}:${key}`;
}

export function cardInfo(id: string): CardInfo | undefined {
  const at = id.indexOf(':');
  if (at < 0) return undefined;
  const key = id.slice(at + 1);
  const found = chapterById(id.slice(0, at));
  if (found) {
    const gloss = found.chapter.glosses[key];
    const source = `${found.story.title} · Bölüm ${found.chapter.number}`;
    return gloss ? { id, key, gloss, source, sentence: sentenceOf(found.chapter, key), ...found } : undefined;
  }
  const track = trackById(id.slice(0, at));
  const gloss = track?.glosses[key];
  if (!track || !gloss) return undefined;
  const sentence = track.lines.flatMap((l) => lineSentences(l.text)).find((s) => s.includes(`[[${key}]]`)) ?? '';
  return { id, key, gloss, source: `${track.title} · Dinleme`, sentence };
}
