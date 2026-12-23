// React state for saved speaking progress (localStorage, read once on start).
import { useCallback, useState } from 'react';
import { finishSpeaking, loadSpeaking, type SpeakingState } from './speaking-progress';
import type { KeyStore } from '../profile/profile-model';

function browserStore(): KeyStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useSpeaking() {
  const [state, setState] = useState<SpeakingState>(() => loadSpeaking(browserStore()));
  const finish = useCallback(
    (kind: 'shadow' | 'tasks', id: string, today: string) => setState((current) => finishSpeaking(browserStore(), current, kind, id, today)),
    [],
  );
  const reset = useCallback(() => setState(loadSpeaking(null)), []);
  return { state, finish, reset };
}
