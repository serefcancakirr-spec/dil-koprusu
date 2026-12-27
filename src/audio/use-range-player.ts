// Stage F3: plays a part of one recording (from a time to a time), as often as wanted. The same steps as "Dinle ve yaz":
// jumping can wait until enough of the file has arrived, and a recording dropped on the very first visit (the offline
// helper taking over while it loads) is loaded again on the next tap.
import { useEffect, useRef, useState } from 'react';

export function useRangePlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const stopAt = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    let frame = 0;
    const tick = () => {
      const el = audio.current;
      if (el && stopAt.current !== null && el.currentTime >= stopAt.current) {
        el.pause();
        stopAt.current = null;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  /** Plays from `from` to `to` seconds (to the end without `to`). */
  const play = (from: number, to?: number) => {
    const el = audio.current;
    if (!el) return;
    let tries = 0;
    const start = () => {
      el.currentTime = from;
      if (Math.abs(el.currentTime - from) > 0.3 && tries < 40) {
        tries += 1;
        window.setTimeout(start, 250);
        return;
      }
      stopAt.current = to === undefined ? null : to + 0.05;
      void el.play().catch(() => setFailed(true));
    };
    if (el.error) el.load();
    if (el.readyState >= 1 && !el.error) start();
    else el.addEventListener('loadedmetadata', start, { once: true });
  };

  const props = {
    ref: audio,
    preload: 'metadata' as const,
    onPlay: () => { setPlaying(true); setFailed(false); },
    onPause: () => setPlaying(false),
    onEnded: () => setPlaying(false),
    onError: () => setFailed(true),
  };
  return { props, play, playing, failed, stop: () => audio.current?.pause() };
}
