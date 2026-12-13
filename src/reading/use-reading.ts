// React state for saved reading progress (localStorage, read once on start).
import { useCallback, useState } from 'react';
import { finishChapter, loadReading, type ReadingState } from './reading-progress';
import type { KeyStore } from '../profile/profile-model';

function browserStore(): KeyStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useReading() {
  const [state, setState] = useState<ReadingState>(() => loadReading(browserStore()));
  const finish = useCallback((id: string, today: string) => setState((current) => finishChapter(browserStore(), current, id, today)), []);
  const reset = useCallback(() => setState(loadReading(null)), []);
  return { state, finish, reset };
}
