// Stage D7c: the recordings of one level (its listening tracks and its speaking tasks' model answers, slow and natural)
// for the "<level> seslerini internetsiz dinle" box (pure, tested). Sizes come from the generated audio-sizes.ts.
import type { LanguageId, Level } from '../languages.ts';
import { LISTENING } from '../listening/listening.ts';
import { audioPath } from '../listening/listening-types.ts';
import { SPEAKING } from '../speaking/speaking.ts';
import { AUDIO_SIZES } from './audio-sizes.ts';

export interface LevelAudio {
  tracks: number;
  tasks: number;
  /** Paths relative to the site, e.g. "audio/en/en-a2-listen-1-slow.mp3". */
  files: string[];
  bytes: number;
}

export function levelAudio(language: LanguageId, level: Level): LevelAudio {
  const tracks = LISTENING[language].filter((t) => t.level === level).map((t) => t.id);
  const tasks = SPEAKING[language].filter((t) => t.level === level).map((t) => t.id);
  const files = [...tracks, ...tasks].flatMap((id) => [audioPath(id, 'slow'), audioPath(id, 'natural')]);
  return { tracks: tracks.length, tasks: tasks.length, files, bytes: files.reduce((sum, f) => sum + (AUDIO_SIZES[f] ?? 0), 0) };
}

/** "4,5 MB" (one decimal, Turkish comma). */
export function megabytes(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(1).replace('.', ',')} MB`;
}

/** "6 dinleme ve 6 konuşma görevinin sesleri · 24 dosya · 4,5 MB" */
export function levelAudioText(a: LevelAudio): string {
  const parts = [a.tracks ? `${a.tracks} dinleme` : '', a.tasks ? `${a.tasks} konuşma görevinin` : ''].filter(Boolean);
  const what = parts.length === 2 ? `${parts[0]} ve ${parts[1]} sesleri` : a.tasks ? `${parts[0]} sesleri` : `${parts[0]}nin sesleri`;
  return `${what} · ${a.files.length} dosya · ${megabytes(a.bytes)}`;
}
