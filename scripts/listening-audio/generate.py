"""Records the Dil Köprüsü listening tracks once with the free, open-source Kokoro voice model (no live AI, no paid
service). Writes <id>-slow.mp3 and <id>-natural.mp3 and the sentence timings (src/listening/timings.ts).
  python generate.py tracks.json <kokoro-v1.0.onnx> <voices-v1.0.bin> <audio folder> <timings.ts>
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

GAP_SENTENCE, GAP_SPEAKER = 0.3, 0.55  # seconds of silence after a sentence / when the speaker changes

def main():
    src, model, voices, out, timings_ts = sys.argv[1:6]
    kokoro = Kokoro(model, voices)
    timings = {}
    if os.path.exists(timings_ts):
        text = open(timings_ts).read()
        timings = json.loads(text[text.index('{'):text.rindex('}') + 1])
    for track in json.load(open(src)):
        timings[track['id']] = {}
        for name, speed in track['speeds'].items():
            parts, rate, pos, marks = [], 24000, 0.0, []
            sents = track['sentences']
            for i, s in enumerate(sents):
                audio, rate = kokoro.create(s['text'].replace('’', "'"), voice=s['voice'], speed=speed, lang=s['lang'])
                marks.append([round(pos, 2), round(pos + len(audio) / rate, 2)])
                gap = GAP_SPEAKER if i + 1 < len(sents) and sents[i + 1]['line'] != s['line'] else GAP_SENTENCE
                parts += [audio, np.zeros(int(rate * gap), dtype=audio.dtype)]
                pos += len(audio) / rate + gap
            wav = f"{out}/{track['id']}-{name}.wav"
            sf.write(wav, np.concatenate(parts), rate)
            # mono, 40 kbit/s: small files that are still clear for speech
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-ac', '1', '-b:a', '40k', wav[:-4] + '.mp3'], check=True)
            os.remove(wav)
            timings[track['id']][name] = marks
            print(track['id'], name, f'{pos:.1f}s')
    body = json.dumps(dict(sorted(timings.items())), separators=(',', ':')).replace('},"', '},\n  "')
    with open(timings_ts, 'w') as f:
        f.write('// Made by scripts/listening-audio/generate.py: [start, end] in seconds of every sentence of each recording.\n')
        f.write('// Never edit by hand; record again after changing a text (scripts/listening-audio/README.md).\n')
        f.write(f'export const TIMINGS: Record<string, Record<\'slow\' | \'natural\', [number, number][]>> = {body};\n')

if __name__ == '__main__':
    main()
