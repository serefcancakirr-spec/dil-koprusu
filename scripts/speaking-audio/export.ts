// Prints every "30 saniye konuş" model answer as JSON for scripts/listening-audio/generate.py (same recorder and speeds
// as the listening tracks). Usage: node scripts/speaking-audio/export.ts [task id or start, e.g. en-a2] > tasks.json
// then: python generate.py tasks.json <kokoro-v1.0.onnx> <voices-v1.0.bin> public/audio/en <scratch>/speaking-timings.ts
// (the timings file is not used by the app: give a path outside the repository). See scripts/listening-audio/README.md.
import { SPEAKING } from '../../src/speaking/speaking.ts';
import { SPEEDS } from '../../src/listening/listening.ts';
import { lineSentences, voiceLang } from '../../src/listening/listening-types.ts';

const only = process.argv[2];
const tasks = Object.values(SPEAKING).flat().filter((t) => !only || t.id === only || t.id.startsWith(only + '-'));
console.log(JSON.stringify(tasks.map((t) => ({
  id: t.id,
  speeds: SPEEDS[t.level],
  sentences: lineSentences(t.model.text).map((text) => ({ line: 0, text, voice: t.model.voice, lang: voiceLang(t.model.voice) })),
})), null, 1));
