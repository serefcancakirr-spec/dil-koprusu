// React state for saved writing progress (localStorage, read once on start).
import { useCallback, useState } from 'react';
import { finishWriting, loadWriting, type WritingState } from './writing-progress';
import type { KeyStore } from '../profile/profile-model';

function browserStore(): KeyStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useWriting() {
  const [state, setState] = useState<WritingState>(() => loadWriting(browserStore()));
  const finish = useCallback((id: string, today: string) => setState((current) => finishWriting(browserStore(), current, id, today)), []);
  const reset = useCallback(() => setState(loadWriting(null)), []);
  return { state, finish, reset };
}
