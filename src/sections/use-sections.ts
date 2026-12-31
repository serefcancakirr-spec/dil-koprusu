// Stage H1: loads parts of the app (and their content) only when a screen needs them, so the first screen opens
// quickly. A loaded part stays loaded for the visit; the offline helper keeps every file, so parts also open offline.
import { useEffect, useState } from 'react';

const LOADERS = {
  grammar: () => import('./grammar'),
  reading: () => import('./reading'),
  listening: () => import('./listening'),
  speaking: () => import('./speaking'),
  writing: () => import('./writing'),
  games: () => import('./games'),
  words: () => import('./words'),
  placement: () => import('./placement'),
};

export type SectionName = keyof typeof LOADERS;
export type Sections = { [K in SectionName]: Awaited<ReturnType<(typeof LOADERS)[K]>> };
export type SectionsState = { status: 'ready'; sections: Partial<Sections> } | { status: 'loading' } | { status: 'failed' };

const loaded: Partial<Sections> = {};
const pending = new Map<SectionName, Promise<void>>();

function load(name: SectionName): Promise<void> {
  if (loaded[name]) return Promise.resolve();
  let p = pending.get(name);
  if (!p) {
    p = (LOADERS[name]() as Promise<never>).then((m) => { (loaded as Record<string, unknown>)[name] = m; }).finally(() => pending.delete(name));
    pending.set(name, p);
  }
  return p;
}

/** The parts a screen needs, loaded; 'loading' while one is on its way, 'failed' when one could not be loaded. */
export function useSections(names: SectionName[]): SectionsState {
  const key = names.join(',');
  const [, setTick] = useState(0);
  const [failed, setFailed] = useState<string | null>(null);
  const ready = names.every((n) => loaded[n]);
  useEffect(() => {
    if (!key || ready) return;
    let live = true;
    Promise.all(key.split(',').map((n) => load(n as SectionName)))
      .then(() => { if (live) setTick((t) => t + 1); })
      .catch(() => { if (live) setFailed(key); });
    return () => { live = false; };
  }, [key, ready]);
  if (ready) return { status: 'ready', sections: loaded };
  return failed === key ? { status: 'failed' } : { status: 'loading' };
}
