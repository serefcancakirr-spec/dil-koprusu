// Prints every "Sıra sende" chat (Stage F3) as JSON for scripts/listening-audio/generate.py: one recording per chat,
// questions in the asker's voice and sample answers in the answer voice, at the level's listening speeds.
// Usage: node scripts/chat-audio/export.ts [chat id or start, e.g. en-a2] > chats.json
// then: python generate.py chats.json <kokoro-v1.0.onnx> <voices-v1.0.bin> public/audio/en src/speaking/chat-timings.ts
// See scripts/listening-audio/README.md ("Sıra sende" chats).
import { CHATS, chatSentences } from '../../src/speaking/chats.ts';
import { SPEEDS } from '../../src/listening/listening.ts';
import { voiceLang } from '../../src/listening/listening-types.ts';

const only = process.argv[2];
const chats = Object.values(CHATS).flat().filter((c) => !only || c.id === only || c.id.startsWith(only + '-'));
console.log(JSON.stringify(chats.map((c) => ({
  id: c.id,
  speeds: SPEEDS[c.level],
  sentences: chatSentences(c).map((s) => {
    const voice = c.voices[s.speaker];
    return { line: s.line, text: s.text, voice, lang: voiceLang(voice) };
  }),
})), null, 1));
