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

## Speaking model answers (Stage D6a)

The "30 saniye konuş" model answers use the same recorder and speeds. Their sentence timings are not used by the app, so write
them outside the repository:

```
node scripts/speaking-audio/export.ts > /tmp/tasks.json        # or: export.ts en-a2  /  export.ts en-a1-speak-3
./venv/bin/python scripts/listening-audio/generate.py /tmp/tasks.json kokoro-v1.0.onnx voices-v1.0.bin public/audio/en /tmp/speaking-timings.ts
```

The D6a model test checks both recordings of every task and that each natural one is under 30 seconds.

## After any new or re-recorded file (Stage D7c)

```
node scripts/audio-sizes.ts             # sizes for the "seslerini internetsiz dinle" box
node scripts/speaking-audio/make-docs.ts  # only after changing a speaking task (durations in docs/konusma-gorevleri.md)
```

The D7c and D7b model tests fail while either file is out of date.

## "Sıra sende" chats (Stage F3)

One recording per chat (questions and sample answers in turn). The app plays one line at a time, so it needs these timings:

```
node scripts/chat-audio/export.ts > /tmp/chats.json            # or: export.ts en-b1  /  export.ts en-a1-chat-2
./venv/bin/python scripts/listening-audio/generate.py /tmp/chats.json kokoro-v1.0.onnx voices-v1.0.bin public/audio/en src/speaking/chat-timings.ts
```

The F3a model test checks both recordings of every chat and one timing per sentence.
