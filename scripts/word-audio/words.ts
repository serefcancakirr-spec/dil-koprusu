// Stage H3: the list of words to record (every headword of the English stories and listening texts) with the
// pronunciation fixes, for generate.py:  node scripts/word-audio/words.ts > words.json
import { STORIES } from '../../src/reading/stories.ts';
import { LISTENING } from '../../src/listening/listening.ts';
import { headword } from '../../src/reading/reading-types.ts';
import { wordSlug } from '../../src/audio/word-audio.ts';

/** Words the voice model reads with the other meaning's pronunciation when alone (British phonemes, as Kokoro writes them).
 * "tear" is the verb (yırtmak, "torn" in the B2 lighthouse story), "close" the verb (kapanmak, "closes" in A1 listening 4). */
export const PHONEME_FIXES: Record<string, string> = { tear: 'tˈeə', close: 'klˈəʊz' };

/** Words the British voice read wrongly whatever we tried ("ache" sounded like "like"); the teacher chose the American
 * female voice af_heart for them (31 Dec 2026). */
export const VOICE_FIXES: Record<string, { voice: string; lang: string }> = { ache: { voice: 'af_heart', lang: 'en-us' } };

/** Every English headword with the levels it appears in (content order). */
export function englishHeadwords(): Map<string, string[]> {
  const words = new Map<string, string[]>();
  const add = (word: string, level: string) => {
    const levels = words.get(word) ?? [];
    if (!levels.includes(level)) levels.push(level);
    words.set(word, levels);
  };
  for (const s of STORIES.en) for (const c of s.chapters) for (const [k, g] of Object.entries(c.glosses)) add(headword(k, g), s.level);
  for (const t of LISTENING.en) for (const [k, g] of Object.entries(t.glosses)) add(headword(k, g), t.level);
  return words;
}

if (process.argv[1]?.endsWith('words.ts')) {
  const list = [...englishHeadwords().keys()].map((word) => ({ word, file: `${wordSlug(word)}.mp3`, phonemes: PHONEME_FIXES[word] ?? null, ...VOICE_FIXES[word] }));
  process.stdout.write(JSON.stringify(list, null, 1));
}
