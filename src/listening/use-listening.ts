// React state for saved listening progress (localStorage, read once on start).
import { useCallback, useState } from 'react';
import { finishTrack, loadListening, type ListeningState } from './listening-progress';
import type { KeyStore } from '../profile/profile-model';

function browserStore(): KeyStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useListening() {
  const [state, setState] = useState<ListeningState>(() => loadListening(browserStore()));
  const finish = useCallback((id: string, today: string) => setState((current) => finishTrack(browserStore(), current, id, today)), []);
  const reset = useCallback(() => setState(loadListening(null)), []);
  return { state, finish, reset };
}
