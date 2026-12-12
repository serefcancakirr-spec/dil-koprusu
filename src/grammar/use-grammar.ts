// React state for the saved grammar progress (localStorage, read once on start).
import { useCallback, useState } from 'react';
import { loadGrammar, recordTopic, type GrammarState, type TopicResult } from './grammar-progress';
import type { KeyStore } from '../profile/profile-model';

function browserStore(): KeyStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useGrammar() {
  const [state, setState] = useState<GrammarState>(() => loadGrammar(browserStore()));
  const record = useCallback((id: string, result: TopicResult) => setState((current) => recordTopic(browserStore(), current, id, result)), []);
  const reset = useCallback(() => setState(loadGrammar(null)), []);
  return { state, record, reset };
}
