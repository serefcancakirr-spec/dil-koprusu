# Listening recordings (Stage D5)

Every listening track in `src/listening/` is recorded once as two MP3 files, `public/audio/en/<id>-slow.mp3` and
`<id>-natural.mp3`, with the free, open-source [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) voice model
(Apache 2.0). No live AI and no paid service: the site only plays the finished files. The voices are the ones the teacher
chose for AI Exam Survival (`Voice` in `listening-types.ts`); the speeds per level are `SPEEDS` in `listening.ts`.
The script also writes `src/listening/timings.ts` (start and end of every sentence) for "tap a sentence to hear it".

## Recording again after a text changes

```bash
# once: the model files (about 350 MB, not kept in the repository)
curl -L -o kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -L -o voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
python3 -m venv venv && ./venv/bin/pip install kokoro-onnx soundfile   # ffmpeg must be installed too

# from the repository root (add a track id, or a start such as en-b1, after export.ts to record only those)
node scripts/listening-audio/export.ts > /tmp/tracks.json
./venv/bin/python scripts/listening-audio/generate.py /tmp/tracks.json kokoro-v1.0.onnx voices-v1.0.bin public/audio/en src/listening/timings.ts
```

Then run `bash tests/run-tests.sh`: the D5a model test checks that every track has both recordings and one timing per sentence.
