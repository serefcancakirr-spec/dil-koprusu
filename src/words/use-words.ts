// React state for the saved word deck (localStorage, read once on start).
import { useCallback, useState } from 'react';
import { addCard, answerCard, loadWords, type WordsState } from './words-model';
import type { KeyStore } from '../profile/profile-model';

function browserStore(): KeyStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useWords() {
  const [state, setState] = useState<WordsState>(() => loadWords(browserStore()));
  const add = useCallback((id: string, today: string) => setState((current) => addCard(browserStore(), current, id, today)), []);
  const answer = useCallback((id: string, known: boolean, today: string) => setState((current) => answerCard(browserStore(), current, id, known, today)), []);
  const reset = useCallback(() => setState(loadWords(null)), []);
  return { state, add, answer, reset };
}
