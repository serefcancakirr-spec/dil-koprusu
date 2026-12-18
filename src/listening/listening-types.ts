// Stage D5a: listening types. A track is a recorded dialogue, message, announcement or short talk. Lines mark glossed
// words as [[key]] like the stories; the transcript is shown only after the questions. Pure, tested in tests/model.
import type { Level } from '../languages.ts';
import type { Exercise, SourceExercise } from '../grammar/grammar-types.ts';
import { GLOSS_MARK, plain, type Gloss } from '../reading/reading-types.ts';

export type TrackKind = 'Konuşma' | 'Mesaj' | 'Duyuru' | 'Anlatım';

/** Kokoro voices approved by the teacher for AI Exam Survival (b… British, a… American; f female, m male). */
export type Voice =
  | 'am_puck' | 'af_sky' | 'bf_lily'
  | 'bf_isabella' | 'bf_alice' | 'bf_emma' | 'af_heart' | 'af_sarah' | 'af_nova' | 'af_bella'
  | 'bm_daniel' | 'bm_lewis' | 'am_michael' | 'am_eric';

export interface Line {
  speaker: string;
  /** Glossed words are written [[key]]. Write "Mr", "Mrs" without a full stop (the sentence split needs it). */
  text: string;
}

export interface SourceTrack {
  /** `<language>-<level>-listen-<n>`; saved (progress and deck cards), never rename. Recordings `<id>-slow.mp3`, `<id>-natural.mp3`. */
  id: string;
  level: Level;
  title: string;
  kind: TrackKind;
  /** One Turkish line: where we are and who speaks. */
  situation: string;
  voices: Record<string, Voice>;
  lines: Line[];
  glosses: Record<string, Gloss>;
  /** Three questions; options[0] is correct. */
  questions: SourceExercise[];
}

export interface Track extends Omit<SourceTrack, 'questions'> {
  /** 1-based number in its level. */
  number: number;
  questions: Exercise[];
}

export type Speed = 'slow' | 'natural';

/** Puts the correct option of question i at (seed + 3i + 1) mod 4 (seed = the track's place over all tracks). */
export function arrangeTrack(track: SourceTrack, seed: number, number: number): Track {
  return {
    ...track,
    number,
    questions: track.questions.map((q, i) => {
      const answer = (seed + i * 3 + 1) % 4;
      const wrong = q.options.slice(1);
      const options = [...wrong.slice(0, answer), q.options[0], ...wrong.slice(answer)] as SourceExercise['options'];
      return { ...q, options, answer };
    }),
  };
}

export interface Spoken {
  /** Index of the line. */
  line: number;
  speaker: string;
  /** The sentence with its [[marks]]. */
  text: string;
}

/** Splits a line after . ! ? when a new sentence (capital letter or a [[marked]] word) follows. */
export function lineSentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+(?=[A-Z[“])/);
}

/** Every sentence of a track in order: the recording has one timing per sentence. */
export function spokenSentences(track: Pick<SourceTrack, 'lines'>): Spoken[] {
  return track.lines.flatMap((l, line) => lineSentences(l.text).map((text) => ({ line, speaker: l.speaker, text })));
}

export function trackWordCount(track: Pick<SourceTrack, 'lines'>): number {
  return track.lines.map((l) => plain(l.text)).join(' ').split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
}

export function trackKeys(track: Pick<SourceTrack, 'lines'>): string[] {
  return track.lines.flatMap((l) => [...l.text.matchAll(GLOSS_MARK)].map((m) => m[1]));
}

/** The recording's path under the site's base address. */
export function audioPath(id: string, speed: Speed): string {
  return `audio/${id.slice(0, 2)}/${id}-${speed}.mp3`;
}

/** en-gb for British voices, en-us for American ones. */
export function voiceLang(voice: Voice): 'en-gb' | 'en-us' {
  return voice.startsWith('b') ? 'en-gb' : 'en-us';
}

/** Sentence index playing at a time (seconds), from [start, end] pairs; the last one started when between sentences. */
export function sentenceAt(timings: readonly (readonly [number, number])[], time: number): number {
  let index = -1;
  for (let i = 0; i < timings.length; i += 1) if (timings[i][0] <= time + 0.01) index = i;
  return index;
}
