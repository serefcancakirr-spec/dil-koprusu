// The placement tests by language, ready to use (correct options spread over A–D, in level order).
import type { LanguageId } from '../languages.ts';
import { PLACEMENT_DE } from './placement-de.ts';
import { PLACEMENT_EN } from './placement-en.ts';
import { arrange, testOrder, type Question } from './placement-model.ts';

export const PLACEMENT: Record<LanguageId, Question[]> = {
  en: testOrder(arrange(PLACEMENT_EN)),
  de: testOrder(arrange(PLACEMENT_DE)),
};
