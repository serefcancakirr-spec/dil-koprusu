// React state for the saved profile (localStorage, read once on start).
import { useCallback, useState } from 'react';
import { clearAppData, loadProfile, saveProfile, type KeyStore, type Profile, type ProfileState } from './profile-model';

function browserStore(): KeyStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useProfile() {
  const [state, setState] = useState<ProfileState>(() => loadProfile(browserStore()));
  const save = useCallback((next: Profile) => setState((current) => saveProfile(browserStore(), current, next)), []);
  const clear = useCallback(() => setState(clearAppData(browserStore())), []);
  return { state, profile: state.profile, save, clear };
}
