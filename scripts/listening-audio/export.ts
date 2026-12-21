// Prints every listening track as JSON for generate.py: id, the two Kokoro speeds and each sentence with its voice.
// Usage: node scripts/listening-audio/export.ts [track id or start, e.g. en-b1] > tracks.json   (see README.md)
import { LISTENING, SPEEDS } from '../../src/listening/listening.ts';
import { spokenSentences, voiceLang } from '../../src/listening/listening-types.ts';
import { plain } from '../../src/reading/reading-types.ts';

const only = process.argv[2];
const tracks = Object.values(LISTENING).flat().filter((t) => !only || t.id === only || t.id.startsWith(only + '-'));
console.log(JSON.stringify(tracks.map((t) => ({
  id: t.id,
  speeds: SPEEDS[t.level],
  sentences: spokenSentences(t).map((s) => ({ line: s.line, text: plain(s.text), voice: t.voices[s.speaker], lang: voiceLang(t.voices[s.speaker]) })),
})), null, 1));
