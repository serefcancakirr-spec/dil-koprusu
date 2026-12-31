// Stage H3: 🔊 next to a word (word panel in stories and listening texts, the review card, the deck list). Plays the
// word's recording (public/audio/<lang>/words); the service worker keeps it after the first play. Shown only when the
// word has a recording. Nothing is saved.
import { useState } from 'react';
import type { LanguageId } from '../languages';
import { AUDIO_SIZES } from './audio-sizes';
import { wordAudioPath } from './word-audio';

let player: HTMLAudioElement | null = null;

export function WordAudioButton({ language, word, testId, big = false }: { language: LanguageId; word: string; testId: string; big?: boolean }) {
  const [failed, setFailed] = useState(false);
  const file = wordAudioPath(language, word);
  if (!(file in AUDIO_SIZES)) return null;
  const play = () => {
    setFailed(false);
    player?.pause();
    player = new Audio(`${import.meta.env.BASE_URL}${file}`);
    player.play().catch(() => setFailed(true));
  };
  return (
    <span className="inline-flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={play}
        className={`grid shrink-0 place-items-center rounded-full bg-[var(--soft)] text-[var(--main)] ${big ? 'h-12 w-12 text-xl' : 'h-11 w-11 text-lg'}`}
        aria-label={`${word} kelimesini dinle`}
        data-testid={testId}
      >
        <span aria-hidden="true">🔊</span>
      </button>
      {failed && <span className="text-sm text-[var(--muted)]" role="status" data-testid={`${testId}-failed`}>Ses açılamadı</span>}
    </span>
  );
}
