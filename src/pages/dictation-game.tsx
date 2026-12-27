// Stage F2: "Dinle ve yaz". Only the sentence plays (its timing in the recording), as often as the learner wants, slow or
// natural. The learner types the missing word (no autocorrect); case and apostrophe style do not matter; one or two
// letters off = "Çok yakın". Hints: first letters, the Turkish meaning (glossed words), then the answer. Nothing saved;
// a glossed word goes to the deck only on a tap.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button, Card, Hero } from '../components/ui';
import type { Language, Level } from '../languages';
import { BackLink } from './grammar-pages';
import { Bubble } from './games-pages';
import { TIMINGS } from '../listening/timings';
import { audioPath, type Speed } from '../listening/listening-types';
import { checkWord, hintOf, type DictationItem, type Verdict } from '../games/dictation-model';

type State = 'typing' | Verdict | 'shown';

function useSentencePlayer(item: DictationItem | undefined, speed: Speed) {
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

  const play = () => {
    const el = audio.current;
    const t = item ? TIMINGS[item.trackId]?.[speed]?.[item.index] : undefined;
    if (!el || !t) return;
    let tries = 0;
    const start = () => {
      el.currentTime = t[0];
      // Jumping can wait until more of the file has arrived (a slow connection): then try again, so the right sentence plays.
      if (Math.abs(el.currentTime - t[0]) > 0.3 && tries < 40) {
        tries += 1;
        window.setTimeout(start, 250);
        return;
      }
      stopAt.current = t[1] + 0.05;
      void el.play().catch(() => setFailed(true));
    };
    // After a failed load (e.g. the offline helper took over in the middle of the very first visit) load the file again.
    if (el.error) el.load();
    if (el.readyState >= 1 && !el.error) start();
    else el.addEventListener('loadedmetadata', start, { once: true });
  };

  const element = item ? (
    <audio
      ref={audio}
      src={`${import.meta.env.BASE_URL}${audioPath(item.trackId, speed)}`}
      preload="metadata"
      onPlay={() => { setPlaying(true); setFailed(false); }}
      onPause={() => setPlaying(false)}
      onEnded={() => setPlaying(false)}
      onError={() => setFailed(true)}
      data-testid="dictation-audio"
      data-speed={speed}
      data-start={item && TIMINGS[item.trackId]?.[speed]?.[item.index]?.[0]}
      data-end={item && TIMINGS[item.trackId]?.[speed]?.[item.index]?.[1]}
    />
  ) : null;
  return { element, play, playing, failed, stop: () => audio.current?.pause() };
}

export function DictationGame({ language, level, round, inDeck, onAdd, onAgain, onBack }: {
  language: Language;
  level: Level;
  round: DictationItem[];
  inDeck: (item: DictationItem) => boolean;
  onAdd: (item: DictationItem) => void;
  onAgain: () => void;
  onBack: () => void;
}) {
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState('');
  const [state, setState] = useState<State>('typing');
  const [tried, setTried] = useState(false);
  const [letters, setLetters] = useState(0);
  const [showTr, setShowTr] = useState(false);
  const [speed, setSpeed] = useState<Speed>('slow');
  const [listened, setListened] = useState(false);
  const item = round[at];
  const player = useSentencePlayer(item, speed);
  const input = useRef<HTMLInputElement>(null);

  if (!item) {
    return (
      <section data-testid="dictation-done">
        <BackLink onClick={onBack} testId="button-dictation-done-back">Oyunlar</BackLink>
        <Hero pose="clap" title="Turu bitirdin!" text={`${round.length} cümleyi dinledin. Kelimeleri aşağıda bir daha görebilirsin.`} testId="dictation-done-hero" />
        <Card className="mt-4" testId="dictation-list">
          <h2 className="text-lg font-bold">Bu turun cümleleri</h2>
          <ul className="mt-2 grid gap-2">
            {round.map((x) => (
              <li key={x.id} className="border-b border-[var(--line)] pb-2 last:border-0">
                <span lang={language.id} className="block">{x.before}<b className="text-[var(--main)]">{x.answer}</b>{x.after}</span>
                <span className="block text-sm text-[var(--muted)]">“<span lang={language.id}>{x.trackTitle}</span>” dinlemesinden</span>
                {x.tr && (
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[15px]">
                    <span><b lang={language.id}>{x.answer}</b> – {x.tr}</span>
                    {inDeck(x)
                      ? <span className="text-sm font-semibold text-[#1d6b3e]">Destende ✓</span>
                      : <button type="button" className="min-h-11 rounded-[10px] px-2 text-sm font-bold text-[var(--main)] underline" onClick={() => onAdd(x)} data-testid={`button-dictation-list-add-${x.id}`}>Desteme ekle</button>}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Card>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Button kind="cta" testId="button-dictation-again" onClick={onAgain}>Yeni tur</Button>
          <Button testId="button-dictation-games" onClick={onBack}>Oyunlara dön</Button>
        </div>
      </section>
    );
  }

  const done = state === 'right' || state === 'shown';
  const hint = hintOf(item.answer, letters);
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (done) return;
    const v = checkWord(typed, item.answer);
    setState(v);
    if (v === 'close' || v === 'wrong') setTried(true);
    if (v !== 'right') input.current?.focus();
  };
  const next = () => {
    player.stop();
    setAt(at + 1);
    setTyped('');
    setState('typing');
    setTried(false);
    setLetters(0);
    setShowTr(false);
    setListened(false);
  };
  const message: ReactNode =
    state === 'right' ? 'Doğru! Kulağın iyi.'
      : state === 'shown' ? <>Doğru kelime: <b lang={language.id}>{item.answer}</b>. Bir daha dinleyip cümleyi takip et.</>
        : state === 'close' ? 'Çok yakın! Bir iki harf farklı. Bir daha dinle.'
          : state === 'wrong' ? 'Olmadı. Bir daha dinle; istersen ilk harfi gösteririm.'
            : state === 'empty' ? 'Önce duyduğun kelimeyi yaz.'
              : listened ? 'Eksik kelimeyi yaz, sonra “Kontrol et”e dokun.' : 'Önce “Dinle”ye dokun. İstediğin kadar dinleyebilirsin.';
  const boxClass = state === 'right' || state === 'shown' ? 'border-[#2e7d4f] bg-[#e8f6ee] text-[#1d6b3e]'
    : state === 'close' || state === 'wrong' ? 'border-[#c9731a] bg-[#fff3e3] text-[#7a3f05]'
      : 'border-[var(--main)] bg-[var(--card)] text-[var(--main)]';
  const width = `${Math.max(item.answer.length, 5) + 2}ch`;
  return (
    <section data-testid="dictation-game">
      <BackLink onClick={() => { player.stop(); onBack(); }} testId="button-dictation-back">Oyunlar</BackLink>
      <p className="text-sm font-semibold text-[var(--muted)]" data-testid="dictation-counter">{level} · Cümle {at + 1} / {round.length}</p>
      <h1 className="mt-1 text-2xl font-bold">Dinle ve yaz</h1>
      <Card className="mt-3">
        <p className="text-sm text-[var(--muted)]">“<span lang={language.id}>{item.trackTitle}</span>” dinlemesinden</p>
        {player.element}
        <div className="mt-3 flex flex-wrap items-stretch gap-2">
          <button type="button" className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-[12px] bg-[var(--main)] px-4 text-lg font-bold text-white hover:bg-[var(--main-dark)]"
            onClick={() => { setListened(true); player.play(); }} data-testid="button-dictation-play" aria-label={listened ? 'Bir daha dinle' : 'Dinle'}>
            <span aria-hidden="true">{player.playing ? '♪' : '▶'}</span>{listened ? 'Bir daha dinle' : 'Dinle'}
          </button>
          <div className="flex overflow-hidden rounded-[12px] border-[1.5px] border-[var(--line)]" role="group" aria-label="Hız">
            {(['slow', 'natural'] as const).map((s) => (
              <button key={s} type="button" aria-pressed={speed === s} onClick={() => { player.stop(); setSpeed(s); }}
                className={`min-h-14 px-3 text-[15px] font-bold text-[var(--main)] ${speed === s ? 'bg-[var(--soft)]' : 'bg-[var(--card)]'}`} data-testid={`button-dictation-${s}`}>
                {s === 'slow' ? 'Yavaş' : 'Doğal'}
              </button>
            ))}
          </div>
        </div>
        {player.failed && (
          <p className="mt-2 text-[15px] text-[#9a3412]" data-testid="dictation-audio-failed">Ses açılamadı. İnternet bağlantını kontrol edip bir daha dene.</p>
        )}
        <form onSubmit={submit} className="mt-4">
          <p className="text-[19px] leading-[2.4]" lang={language.id} data-testid="dictation-sentence">
            {item.before}
            {done ? (
              <span className={`inline-block rounded-[10px] border-2 px-2 font-bold leading-[2.1] ${boxClass}`} data-testid="dictation-answer">{item.answer}</span>
            ) : (
              <input
                ref={input}
                type="text"
                value={typed}
                onChange={(e) => { setTyped(e.target.value); if (state !== 'typing') setState('typing'); }}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="done"
                aria-label="Eksik kelime"
                placeholder={hint ? `${hint}…` : ''}
                style={{ width }}
                className={`inline-block max-w-full rounded-[10px] border-2 px-2 py-1 align-middle text-[19px] font-bold leading-tight outline-none focus:shadow-[0_0_0_3px_var(--soft)] ${boxClass}`}
                data-testid="dictation-input"
              />
            )}
            {item.after}
          </p>
          {!done && (
            <>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" disabled={letters >= item.answer.length - 1} onClick={() => setLetters(letters + 1)}
                  className="min-h-11 rounded-full border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 text-sm font-bold text-[var(--main)] disabled:opacity-60" data-testid="button-dictation-letter">
                  {letters ? 'Bir harf daha göster' : 'İlk harfi göster'}
                </button>
                {item.tr && (
                  <button type="button" disabled={showTr} onClick={() => setShowTr(true)}
                    className="min-h-11 rounded-full border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 text-sm font-bold text-[var(--main)]" data-testid="button-dictation-tr">
                    {showTr ? <>Türkçesi: {item.tr}</> : 'Türkçesini göster'}
                  </button>
                )}
                {tried && (
                  <button type="button" onClick={() => { player.stop(); setState('shown'); }}
                    className="min-h-11 rounded-full border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 text-sm font-bold text-[var(--main)]" data-testid="button-dictation-show">
                    Cevabı göster
                  </button>
                )}
              </div>
              <Button kind="cta" className="mt-4 w-full" testId="button-dictation-check" onClick={() => submit()}>Kontrol et</Button>
            </>
          )}
        </form>
        {done && (
          <>
            <p className="mt-2 text-sm text-[var(--muted)]" data-testid="dictation-speaker">Konuşan: <span lang={language.id}>{item.speaker}</span></p>
            {item.tr && (
              <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[15px]" data-testid="dictation-word">
                <span><b lang={language.id} className="text-[var(--main)]">{item.answer}</b> – {item.tr}</span>
                {inDeck(item)
                  ? <span className="text-sm font-semibold text-[#1d6b3e]" data-testid="dictation-in-deck">Destende ✓</span>
                  : <button type="button" className="min-h-11 rounded-[10px] px-2 text-sm font-bold text-[var(--main)] underline" onClick={() => onAdd(item)} data-testid="button-dictation-add">Desteme ekle</button>}
              </p>
            )}
            <Button kind="cta" className="mt-4 w-full" testId="button-dictation-next" onClick={next}>{at + 1 < round.length ? 'Sonraki cümle' : 'Turu bitir'}</Button>
          </>
        )}
      </Card>
      <Bubble pose={state === 'right' ? 'cheer' : state === 'close' || state === 'wrong' ? 'encourage' : 'point'}>{message}</Bubble>
      <p className="mt-3 text-sm text-[var(--muted)]">Süre yok, puan yok. Büyük-küçük harf ve kesme işaretinin türü önemli değil.</p>
    </section>
  );
}
