// Placement test rules (Stage D2, approved with the teacher). Pure, tested in tests/model/d2-placement.test.ts.
// 20 questions, 4 per level A1→C1, easy to hard. A level is passed with 3 or more correct out of 4.
// After a level with fewer than 2 correct the test stops (no point in harder questions).
// Suggested level = the highest level passed without a gap from A1 (A1 if none). "Bilmiyorum" counts as not correct.
// No scores or percentages: only the real number of correct answers per level is shown.
import { LEVELS, type Level } from '../languages.ts';

export type Skill = 'grammar' | 'vocabulary' | 'reading';

/** A question as written: options[0] is the correct answer (moved to its place by `arrange`). */
export interface SourceQuestion {
  id: string;
  level: Level;
  skill: Skill;
  /** Turkish instruction, e.g. "Boşluğa en uygun kelimeyi seç." */
  instruction: string;
  /** Short text to read first (reading questions). */
  text?: string;
  prompt: string;
  options: [string, string, string, string];
  /** Turkish explanation; never names an option by its letter. */
  explanation: string;
}

export interface Question extends Omit<SourceQuestion, 'options'> {
  options: string[];
  answer: number;
}

export const PER_LEVEL = 4;
export const PASS = 3;
export const STOP_BELOW = 2;

/** Puts the correct option at a fixed, evenly spread place (A–D) so answers do not always sit in the same spot. */
export function arrange(questions: readonly SourceQuestion[]): Question[] {
  return questions.map((q, i) => {
    const answer = (i * 3 + 1) % 4;
    const others = q.options.slice(1);
    const options = [...others.slice(0, answer), q.options[0], ...others.slice(answer)];
    return { ...q, options, answer };
  });
}

/** Questions in test order: by level A1→C1, keeping the written order inside a level. */
export function testOrder(questions: readonly Question[]): Question[] {
  return LEVELS.flatMap((level) => questions.filter((q) => q.level === level));
}

/** null = "Bilmiyorum" (not correct). */
export type Answer = number | null;

export interface TestState {
  /** Answers given so far, in test order. */
  answers: Answer[];
}

/** Correct answers per level (null for a level not reached yet). */
export function levelCounts(questions: readonly Question[], answers: readonly Answer[]): (number | null)[] {
  return LEVELS.map((level, li) => {
    const start = li * PER_LEVEL;
    if (answers.length <= start) return null;
    let correct = 0;
    for (let i = start; i < Math.min(start + PER_LEVEL, answers.length); i += 1) {
      if (answers[i] !== null && answers[i] === questions[i].answer) correct += 1;
    }
    return correct;
  });
}

/** True when the test is over: all 20 answered, or a whole level ended with fewer than 2 correct. */
export function isFinished(questions: readonly Question[], answers: readonly Answer[]): boolean {
  if (answers.length >= questions.length) return true;
  if (answers.length === 0 || answers.length % PER_LEVEL !== 0) return false;
  const counts = levelCounts(questions, answers);
  const last = counts[answers.length / PER_LEVEL - 1];
  return last !== null && last < STOP_BELOW;
}

/** The highest level passed (3+ of 4) without a gap from A1; A1 when none is passed. */
export function suggestedLevel(counts: readonly (number | null)[]): Level {
  let level: Level = LEVELS[0];
  for (let i = 0; i < LEVELS.length; i += 1) {
    const c = counts[i];
    if (c === null || c < PASS) break;
    level = LEVELS[i];
  }
  return level;
}

/** Counts for saving: every level the test did not reach is null (always 5 entries). */
export function finalCounts(questions: readonly Question[], answers: readonly Answer[]): (number | null)[] {
  return levelCounts(questions, answers);
}
