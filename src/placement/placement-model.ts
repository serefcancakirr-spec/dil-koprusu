// Placement test rules (Stage D2, approved with the teacher; Stage E4: English 30 questions, teacher chose 4 of 6).
// Pure, tested in tests/model/d2-placement.test.ts and e4-placement-30.test.ts.
// The same number of questions per level A1→C1, easy to hard: English 6 (30 in all), German 4 (20, still hidden).
// 6 per level: a level is passed with 4+ correct, the test stops after a level with fewer than 3.
// 4 per level (D2): passed with 3+, stops below 2. (No point in harder questions after a level that was too hard.)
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

export interface Rules {
  perLevel: number;
  pass: number;
  stopBelow: number;
}

/** The rules for a test with this many questions per level (6 since Stage E4, 4 in Stage D2). */
export function rulesFor(perLevel: number): Rules {
  if (perLevel === 6) return { perLevel, pass: 4, stopBelow: 3 };
  if (perLevel === 4) return { perLevel, pass: 3, stopBelow: 2 };
  throw new Error(`No placement rules for ${perLevel} questions per level`);
}

/** The rules of a whole test (its questions are spread evenly over the five levels). */
export function rulesOf(questions: readonly { level: Level }[]): Rules {
  return rulesFor(questions.length / LEVELS.length);
}

/** Most correct answers a level can have in any test (for reading saved counts). */
export const MAX_PER_LEVEL = 6;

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
  const { perLevel } = rulesOf(questions);
  return LEVELS.map((level, li) => {
    const start = li * perLevel;
    if (answers.length <= start) return null;
    let correct = 0;
    for (let i = start; i < Math.min(start + perLevel, answers.length); i += 1) {
      if (answers[i] !== null && answers[i] === questions[i].answer) correct += 1;
    }
    return correct;
  });
}

/** True when the test is over: all questions answered, or a whole level ended below the stop line. */
export function isFinished(questions: readonly Question[], answers: readonly Answer[]): boolean {
  const { perLevel, stopBelow } = rulesOf(questions);
  if (answers.length >= questions.length) return true;
  if (answers.length === 0 || answers.length % perLevel !== 0) return false;
  const counts = levelCounts(questions, answers);
  const last = counts[answers.length / perLevel - 1];
  return last !== null && last < stopBelow;
}

/** The highest level passed without a gap from A1; A1 when none is passed. */
export function suggestedLevel(counts: readonly (number | null)[], pass: number): Level {
  let level: Level = LEVELS[0];
  for (let i = 0; i < LEVELS.length; i += 1) {
    const c = counts[i];
    if (c === null || c < pass) break;
    level = LEVELS[i];
  }
  return level;
}

/** Counts for saving: every level the test did not reach is null (always 5 entries). */
export function finalCounts(questions: readonly Question[], answers: readonly Answer[]): (number | null)[] {
  return levelCounts(questions, answers);
}
