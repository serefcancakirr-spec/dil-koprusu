// Stage H3: one short recording per headword a learner can tap in a story or a listening text (English only for now),
// made once offline with the free, open-source Kokoro voice model (scripts/word-audio). Pure, tested.
import type { LanguageId } from '../languages.ts';

/** "have a nap" → "have-a-nap", "don't" → "dont". */
export function wordSlug(word: string): string {
  return word.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** "audio/en/words/have-a-nap.mp3" (relative to the site). */
export function wordAudioPath(language: LanguageId, word: string): string {
  return `audio/${language}/words/${wordSlug(word)}.mp3`;
}
