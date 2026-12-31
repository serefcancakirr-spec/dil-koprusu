// Stage H1: answers about the content (how many, which levels, does an id exist) from the small generated index,
// so the first screens do not need the content files. Pure; tests check it gives the same answers as the content.
import { LEVELS, type LanguageId, type Level } from '../languages.ts';
import { CONTENT_INDEX } from './content-index.ts';

export type ContentKind = 'topics' | 'stories' | 'chapters' | 'tracks' | 'tasks' | 'chats' | 'writing';

function rowsOf(language: LanguageId, kind: ContentKind): [string, Level, ...unknown[]][] {
  return CONTENT_INDEX[language][kind];
}

/** Ids of a kind in content order, optionally of one level. */
export function idsOf(language: LanguageId, kind: ContentKind, level?: Level): string[] {
  return rowsOf(language, kind).filter((r) => !level || r[1] === level).map((r) => r[0]);
}

/** Levels that have content of this kind (grammar in content order, the others in A1–C1 order, as before). */
export function levelsOf(language: LanguageId, kind: ContentKind): Level[] {
  if (kind === 'topics') {
    const levels: Level[] = [];
    for (const r of rowsOf(language, kind)) if (!levels.includes(r[1])) levels.push(r[1]);
    return levels;
  }
  return LEVELS.filter((l) => rowsOf(language, kind).some((r) => r[1] === l));
}

/** The level of an id in any language, or undefined when it does not exist. */
export function levelOf(kind: ContentKind, id: string): Level | undefined {
  for (const lang of Object.keys(CONTENT_INDEX) as LanguageId[]) {
    const row = rowsOf(lang, kind).find((r) => r[0] === id);
    if (row) return row[1];
  }
  return undefined;
}

export function exists(kind: ContentKind, id: string): boolean {
  return levelOf(kind, id) !== undefined;
}

/** Whether a grammar topic has a second practice ("Alıştırma 2"). */
export function topicHasMore(id: string): boolean {
  for (const lang of Object.keys(CONTENT_INDEX) as LanguageId[]) {
    const row = CONTENT_INDEX[lang].topics.find((r) => r[0] === id);
    if (row) return row[2] === 1;
  }
  return false;
}

/** Whether "<chapter or track id>:<key>" is a word card of the content (the same rule as `cardInfo`). */
export function isCard(id: string): boolean {
  const at = id.indexOf(':');
  if (at < 0) return false;
  const source = id.slice(0, at);
  const key = id.slice(at + 1);
  for (const lang of Object.keys(CONTENT_INDEX) as LanguageId[]) {
    const keys = CONTENT_INDEX[lang].cards[source];
    if (keys) return keys.includes(key);
  }
  return false;
}

/** The deck's card ids of a language (the same cards as `deckOf`, without loading the content). */
export function deckIdsOf(cards: Record<string, unknown>, language: LanguageId): string[] {
  return Object.keys(cards).filter((id) => id.startsWith(`${language}-`) && isCard(id));
}
