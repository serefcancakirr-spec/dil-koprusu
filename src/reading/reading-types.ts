// Stage D4a: story types. A chapter's text marks glossed words as [[key]]; `glosses[key]` gives the Turkish meaning.
// Pure, tested in tests/model.
import type { Level } from '../languages.ts';
import type { Exercise, SourceExercise } from '../grammar/grammar-types.ts';

export type PartOfSpeech = 'isim' | 'fiil' | 'sıfat' | 'zarf' | 'edat' | 'kalıp';

export interface Gloss {
  /** The card's headword when it differs from the key (e.g. key "neighbours" → word "neighbour"). */
  word?: string;
  /** Turkish meaning. */
  tr: string;
  pos: PartOfSpeech;
  /** Optional short Turkish note, e.g. "çoğulu: neighbours". Without it, a different key is shown as "hikâyede: …". */
  note?: string;
}

export interface SourceChapter {
  title: string;
  /** Paragraphs; glossed words are written [[key]]. */
  paragraphs: string[];
  glosses: Record<string, Gloss>;
  /** Two comprehension questions; options[0] is correct. */
  questions: SourceExercise[];
}

export interface SourceStory {
  /** `<language>-<level>-<name>`. Chapter ids are `<story id>-<n>` and are saved; never rename. */
  id: string;
  level: Level;
  title: string;
  /** One Turkish line for the story list. */
  summary: string;
  chapters: SourceChapter[];
}

export interface Chapter extends Omit<SourceChapter, 'questions'> {
  id: string;
  number: number;
  questions: Exercise[];
}

export interface Story extends Omit<SourceStory, 'chapters'> {
  chapters: Chapter[];
}

export const GLOSS_MARK = /\[\[(.+?)\]\]/g;

/** Puts the correct option of question i at (seed + 3i + 1) mod 4, like the grammar exercises. */
export function arrangeStory(story: SourceStory, seed: number): Story {
  return {
    ...story,
    chapters: story.chapters.map((chapter, c) => ({
      ...chapter,
      id: `${story.id}-${c + 1}`,
      number: c + 1,
      questions: chapter.questions.map((q, i) => {
        const answer = (seed + c + i * 3 + 1) % 4;
        const wrong = q.options.slice(1);
        const options = [...wrong.slice(0, answer), q.options[0], ...wrong.slice(answer)] as SourceExercise['options'];
        return { ...q, options, answer };
      }),
    })),
  };
}

/** Plain text of a paragraph (marks removed). */
export function plain(text: string): string {
  return text.replace(GLOSS_MARK, '$1');
}

/** Splits a paragraph into sentences; never inside “quotes”. */
export function sentences(paragraph: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < paragraph.length; i += 1) {
    const ch = paragraph[i];
    if (ch === '“') depth += 1;
    else if (ch === '”') depth = Math.max(0, depth - 1);
    if (depth === 0 && /[.!?”]/.test(ch) && paragraph[i + 1] === ' ' && /[A-Z“]/.test(paragraph[i + 2] ?? '')) {
      const piece = paragraph.slice(start, i + 1).trim();
      // a closing quote ends a sentence only when the quote itself ended with . ! or ? and no "Elif asks." follows
      const tag = /^ [A-Z][a-z]+ (says|asks|said|asked|shouts|shouted)\b/.test(paragraph.slice(i + 1));
      if (ch !== '”' || (/[.!?]/.test(paragraph[i - 1]) && !tag)) {
        out.push(piece);
        start = i + 1;
      }
    }
  }
  const last = paragraph.slice(start).trim();
  if (last) out.push(last);
  return out;
}

/** The sentence (with marks) where a gloss key first appears. */
export function sentenceOf(chapter: SourceChapter, key: string): string {
  for (const p of chapter.paragraphs) {
    for (const s of sentences(p)) if (s.includes(`[[${key}]]`)) return s;
  }
  return '';
}

/** All marked keys of a chapter in reading order. */
export function markedKeys(chapter: SourceChapter): string[] {
  return chapter.paragraphs.flatMap((p) => [...p.matchAll(GLOSS_MARK)].map((m) => m[1]));
}

export function wordCount(chapter: SourceChapter): number {
  return chapter.paragraphs.map(plain).join(' ').split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
}

/** The card headword of a gloss. */
export function headword(key: string, gloss: Gloss): string {
  return gloss.word ?? key;
}

/** The small note under a meaning: the gloss note, or "hikâyede: <key>" when the story uses another form. */
export function glossNote(key: string, gloss: Gloss): string {
  if (gloss.note) return gloss.note;
  return gloss.word && gloss.word !== key ? `hikâyede: ${key}` : '';
}
