// Stage D7c: the recordings of one level (its listening tracks and its speaking tasks' model answers, slow and natural)
// for the "<level> seslerini internetsiz dinle" box (pure, tested). Sizes come from the generated audio-sizes.ts.
import type { LanguageId, Level } from '../languages.ts';
import { LISTENING } from '../listening/listening.ts';
import { audioPath } from '../listening/listening-types.ts';
import { SPEAKING } from '../speaking/speaking.ts';
import { STORIES } from '../reading/stories.ts';
import { headword } from '../reading/reading-types.ts';
import { AUDIO_SIZES } from './audio-sizes.ts';
import { wordAudioPath } from './word-audio.ts';

export interface LevelAudio {
  tracks: number;
  tasks: number;
  /** Stage H3: words of the level's stories and listening texts that have a recording. */
  words: number;
  /** Paths relative to the site, e.g. "audio/en/en-a2-listen-1-slow.mp3". */
  files: string[];
  bytes: number;
}

export function levelAudio(language: LanguageId, level: Level): LevelAudio {
  const tracks = LISTENING[language].filter((t) => t.level === level).map((t) => t.id);
  const tasks = SPEAKING[language].filter((t) => t.level === level).map((t) => t.id);
  const glosses = [
    ...STORIES[language].filter((st) => st.level === level).flatMap((st) => st.chapters.map((c) => c.glosses)),
    ...LISTENING[language].filter((t) => t.level === level).map((t) => t.glosses),
  ];
  const words = [...new Set(glosses.flatMap((g) => Object.entries(g).map(([k, gloss]) => wordAudioPath(language, headword(k, gloss)))))]
    .filter((f) => f in AUDIO_SIZES);
  const files = [...[...tracks, ...tasks].flatMap((id) => [audioPath(id, 'slow'), audioPath(id, 'natural')]), ...words];
  return { tracks: tracks.length, tasks: tasks.length, words: words.length, files, bytes: files.reduce((sum, f) => sum + (AUDIO_SIZES[f] ?? 0), 0) };
}

/** "4,5 MB" (one decimal, Turkish comma). */
export function megabytes(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(1).replace('.', ',')} MB`;
}

/** "10 dinleme, 6 konuşma görevi ve 182 kelimenin sesleri · 214 dosya · 7,4 MB" (H3: words too). */
export function levelAudioText(a: LevelAudio): string {
  const parts = [a.tracks ? `${a.tracks} dinleme` : '', a.tasks ? `${a.tasks} konuşma görevi` : '', a.words ? `${a.words} kelime` : ''].filter(Boolean);
  const what = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} ve ${parts[parts.length - 1]}` : parts[0];
  return `${what}nin sesleri · ${a.files.length} dosya · ${megabytes(a.bytes)}`;
}
