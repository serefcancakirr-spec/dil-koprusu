"""Records one short file per word for Dil Köprüsü (Stage H3) once, offline, with the free, open-source Kokoro voice
model (British English, voice bf_emma, speed 0.9; no live AI, no paid service). Existing files are kept.
  node scripts/word-audio/words.ts > words.json
  python generate.py words.json <kokoro-v1.0.onnx> <voices-v1.0.bin> public/audio/en/words
Then: node scripts/audio-sizes.ts
"""
import json, os, subprocess, sys, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro

VOICE, SPEED, LANG = 'bf_emma', 0.9, 'en-gb'

def main():
    src, model, voices, out = sys.argv[1:5]
    os.makedirs(out, exist_ok=True)
    kokoro = Kokoro(model, voices)
    for item in json.load(open(src)):
        target = os.path.join(out, item['file'])
        if os.path.exists(target):
            continue
        voice, lang = item.get('voice', VOICE), item.get('lang', LANG)  # VOICE_FIXES in words.ts
        if item['phonemes']:
            audio, rate = kokoro.create(item['phonemes'], voice=voice, speed=SPEED, lang=lang, is_phonemes=True)
        else:
            audio, rate = kokoro.create(item['word'], voice=voice, speed=SPEED, lang=lang)
        with tempfile.NamedTemporaryFile(suffix='.wav') as wav:
            sf.write(wav.name, audio, rate)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav.name, '-ac', '1', '-b:a', '40k', target], check=True)
        print(item['file'], round(len(audio) / rate, 2), flush=True)

if __name__ == '__main__':
    main()
