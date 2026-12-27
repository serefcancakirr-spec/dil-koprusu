// Stage F3: every "Sıra sende" chat by language (English A1–B1 in F3a, B2–C1 in F3b). German comes only after a German
// teacher's check. Pure, tested.
import { LEVELS, type LanguageId, type Level } from '../languages.ts';
import { lineSentences } from '../listening/listening-types.ts';
import type { Chat } from './chat-types.ts';
import { EN_CHATS_A1_B1 } from './en-chats-a1-b1.ts';
import { EN_CHATS_B2_C1 } from './en-chats-b2-c1.ts';

export const CHATS: Record<LanguageId, Chat[]> = {
  en: [...EN_CHATS_A1_B1, ...EN_CHATS_B2_C1],
  de: [],
};

export function chatsOf(language: LanguageId, level: Level): Chat[] {
  return CHATS[language].filter((c) => c.level === level);
}

export function chatLevels(language: LanguageId): Level[] {
  return LEVELS.filter((l) => CHATS[language].some((c) => c.level === l));
}

export function chatById(id: string): Chat | undefined {
  for (const list of Object.values(CHATS)) {
    const found = list.find((c) => c.id === id);
    if (found) return found;
  }
  return undefined;
}

/** The recording's lines in order: question 1, sample answer 1, question 2, … (line 2i = question i, 2i + 1 = its answer). */
export function chatLines(chat: Chat): { speaker: 'asker' | 'answer'; text: string }[] {
  return chat.turns.flatMap((t) => [{ speaker: 'asker' as const, text: t.q }, { speaker: 'answer' as const, text: t.answer }]);
}

/** Every sentence of the recording with its line (the recording has one timing per sentence). */
export function chatSentences(chat: Chat): { line: number; speaker: 'asker' | 'answer'; text: string }[] {
  return chatLines(chat).flatMap((l, line) => lineSentences(l.text).map((text) => ({ line, speaker: l.speaker, text })));
}

/** First and last sentence index of a line (to play just that line). */
export function lineRange(chat: Chat, line: number): [number, number] {
  const all = chatSentences(chat);
  const first = all.findIndex((s) => s.line === line);
  let last = first;
  while (last + 1 < all.length && all[last + 1].line === line) last += 1;
  return [first, last];
}
