// Stage D7c: "<level> seslerini internetsiz dinle" on the Listening and Speaking lists. Downloads the level's recordings
// (the site's own files) into the same browser cache the service worker plays them from (`dil-koprusu-audio-v1`); files
// already played count as downloaded. Nothing is saved in localStorage. Hidden where the browser has no cache storage.
import { useEffect, useRef, useState } from 'react';
import { Button, Card } from '../components/ui';
import type { LanguageId, Level } from '../languages';
import { levelAudio, levelAudioText } from './level-audio-model';

export const AUDIO_CACHE = 'dil-koprusu-audio-v1';
const urlOf = (file: string) => new URL(`${import.meta.env.BASE_URL}${file}`, window.location.origin).href;

type Status = { name: 'checking' } | { name: 'idle'; have: number } | { name: 'loading'; have: number } | { name: 'done' } | { name: 'failed'; have: number };

async function countCached(files: string[]): Promise<number> {
  const cache = await caches.open(AUDIO_CACHE);
  let have = 0;
  for (const f of files) if (await cache.match(urlOf(f))) have += 1;
  return have;
}

export function LevelAudioBox({ language, level, testId = 'level-audio' }: { language: LanguageId; level: Level; testId?: string }) {
  const audio = levelAudio(language, level);
  const total = audio.files.length;
  const [status, setStatus] = useState<Status>({ name: 'checking' });
  const run = useRef(0);
  const supported = typeof window !== 'undefined' && 'caches' in window;

  useEffect(() => {
    if (!supported || !total) return;
    const id = ++run.current;
    setStatus({ name: 'checking' });
    countCached(audio.files)
      .then((have) => id === run.current && setStatus(have === total ? { name: 'done' } : { name: 'idle', have }))
      .catch(() => id === run.current && setStatus({ name: 'idle', have: 0 }));
    return () => {
      run.current += 1; // a level change stops a running download
    };
  }, [language, level, supported, total]);

  const download = async () => {
    const id = ++run.current;
    const cache = await caches.open(AUDIO_CACHE);
    let have = await countCached(audio.files);
    setStatus({ name: 'loading', have });
    for (const f of audio.files) {
      if (id !== run.current) return;
      const url = urlOf(f);
      if (await cache.match(url)) continue;
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(String(response.status));
        // With the service worker the file is already cached on the way; without it the page keeps it itself.
        if (!(await cache.match(url))) await cache.put(url, response);
      } catch {
        if (id === run.current) setStatus({ name: 'failed', have });
        return;
      }
      have += 1;
      if (id === run.current) setStatus({ name: 'loading', have });
    }
    if (id === run.current) setStatus({ name: 'done' });
  };

  if (!supported || !total || status.name === 'checking') return null;
  return (
    <Card className="mt-3 flex items-start gap-3" testId={testId}>
      <span className="text-3xl" aria-hidden="true">{status.name === 'done' ? '✅' : '📥'}</span>
      <div className="min-w-0 flex-1" data-state={status.name} data-testid={`${testId}-state`}>
        {status.name === 'done' ? (
          <>
            <p className="font-bold">{level} sesleri bu cihazda.</p>
            <p className="text-[15px] text-[var(--muted)]">İnternet olmadan da dinleyebilirsin.</p>
          </>
        ) : status.name === 'loading' ? (
          <>
            <p className="font-bold">{level} sesleri iniyor…</p>
            <p className="text-[15px] text-[var(--muted)]" data-testid={`${testId}-count`}>{status.have} / {total} dosya</p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--soft)]" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={status.have} aria-label={`${level} sesleri iniyor`}>
              <i className="block h-full bg-[var(--main)]" style={{ width: `${Math.round((status.have / total) * 100)}%` }} />
            </div>
          </>
        ) : (
          <>
            <p className="font-bold">{level} seslerini internetsiz dinle</p>
            <p className="text-[15px] text-[var(--muted)]" data-testid={`${testId}-text`}>
              {status.name === 'failed'
                ? `Bağlantı kesildi. ${status.have} / ${total} dosya indi.`
                : `${levelAudioText(audio)}.${status.have ? ` ${status.have} dosya zaten var.` : ''} Wi-Fi’deyken indirmen daha iyi olur.`}
            </p>
            <Button kind="cta" className="mt-3" testId={`${testId}-button`} onClick={() => void download()}>
              {status.name === 'failed' ? 'Yeniden dene' : 'İndir'}
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}
