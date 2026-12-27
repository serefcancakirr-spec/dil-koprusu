// Stage F3: "Sıra sende" (teacher chose 1A = a game on the Oyunlar page with a link on the Konuşma page, 2A = 4 chats a
// level, 3A = the question is hidden until "Yazılı göster", 4A = F3a A1–B1, F3b B2–C1). Someone asks five questions, the
// learner answers aloud (the sound stays in memory on the device, never uploaded or saved), then hears a sample answer.
// One recording per chat (Kokoro, offline): question 1, sample answer 1, question 2, … with a timing per sentence.
import type { Level } from '../languages.ts';
import type { Voice } from '../listening/listening-types.ts';

export interface ChatTurn {
  /** What the asker says (English; may be two short sentences). */
  q: string;
  /** "Ne diyebilirsin?" in Turkish. */
  hint: string;
  /** Two or three English helper phrases ("…" = the learner's own words). */
  phrases: string[];
  /** The sample answer (English). */
  answer: string;
  /** Menti's question after the sample (Turkish), e.g. "Sen de adını söyledin mi?". */
  check: string;
}

export interface Chat {
  /** `<language>-<level>-chat-<n>`; the recording is `<id>-slow.mp3` / `<id>-natural.mp3`. Not saved anywhere. */
  id: string;
  level: Level;
  /** Turkish title, e.g. "Yeni sınıf arkadaşı". */
  title: string;
  icon: string;
  /** One short Turkish line under the title, e.g. "Lily ile tanış". */
  about: string;
  /** Who asks (shown as "Lily soruyor") and the two voices. */
  asker: string;
  voices: { asker: Voice; answer: Voice };
  turns: ChatTurn[];
}

export const CHAT_TURNS = 5;
/** The longest answer recording: 15 seconds up to B1, 25 at B2–C1 (Stage F3b, teacher chose 2A: longer answers). */
export function answerSeconds(level: Level): number {
  return level === 'B2' || level === 'C1' ? 25 : 15;
}
