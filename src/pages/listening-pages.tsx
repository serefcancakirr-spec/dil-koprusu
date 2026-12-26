// Stage D5a: listening. Track list (level tabs), a track with its recording (Yavaş / Doğal, 5 sn geri), three
// questions, then the transcript (tap ▶ to hear one sentence, tap a word for its meaning and "Desteme ekle"), and the
// "finished" screen. Saved only when "Dinlemeyi bitir" is tapped. The recordings are files made once offline (Kokoro).
import { LevelAudioBox } from '../audio/level-audio-box';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Button, Card, Hero } from '../components/ui';
import type { MentiPose } from '../components/menti';
import { LEVELS, type Language, type Level } from '../languages';
import { GLOSS_MARK } from '../reading/reading-types';
import { audioPath, sentenceAt, spokenSentences, type Speed, type Track } from '../listening/listening-types';
import { defaultSpeed, listeningLevels, tracksOf } from '../listening/listening';
import { TIMINGS } from '../listening/timings';
import type { ListeningProgress } from '../listening/listening-progress';
import { BackLink } from './grammar-pages';
import { QuestionList, WordPanel, keyId } from './reading-pages';
import { WeekCard } from './week-card';
import type { Week } from '../words/week';

function laterNote(levels: Level[]): string {
  const later = LEVELS.slice(LEVELS.indexOf(levels[levels.length - 1]) + 1);
  if (!later.length) return '';
  const names = later.length > 1 ? `${later.slice(0, -1).join(', ')} ve ${later[later.length - 1]}` : later[0];
  return `${names} dinlemeleri sonraki ${later.length > 1 ? 'aşamalarda' : 'aşamada'} eklenecek.`;
}

/** "0:07", "1:05". */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const KIND_ICON = { Konuşma: '💬', Mesaj: '📱', Duyuru: '📢', Anlatım: '🎙️' } as const;

export function ListeningList({ language, level, onLevel, progress, unreadable, onOpen, onBack }: {
  language: Language;
  level: Level;
  onLevel: (level: Level) => void;
  progress: ListeningProgress;
  unreadable: boolean;
  onOpen: (trackId: string) => void;
  onBack: () => void;
}) {
  const levels = listeningLevels(language.id);
  const tracks = tracksOf(language.id, level);
  return (
    <section data-testid="listening-list">
      <BackLink onClick={onBack} testId="button-listening-back">{language.name} sayfası</BackLink>
      <h1 className="mt-1 text-2xl font-bold">Dinleme</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]">Kısa konuşmalar, mesajlar ve duyurular. Yavaş ya da doğal hızda dinle, soruları cevapla, sonra metne bak.</p>
      {unreadable && (
        <Card className="mt-3 border-[#b3261e]" testId="listening-unreadable-note">
          <p className="text-[15px] leading-relaxed">Bu cihazda okunamayan eski bir dinleme kaydı var. Ona dokunmadık; bu ziyarette bitirdiğin dinlemeler kaydedilmeyecek.</p>
        </Card>
      )}
      <div className="mt-4 flex gap-2" role="tablist" aria-label="Seviye">
        {levels.map((l) => (
          <button
            key={l}
            type="button"
            role="tab"
            aria-selected={l === level}
            onClick={() => onLevel(l)}
            aria-label={`${l}, ${tracksOf(language.id, l).length} dinleme`}
            className={`min-h-12 flex-1 basis-0 rounded-[12px] px-2 py-1 text-center sm:max-w-36 ${l === level ? 'bg-[var(--main)] text-white' : 'border-[1.5px] border-[var(--line)] bg-[var(--card)] text-[var(--main)] hover:border-[var(--main)]'}`}
            data-testid={`listening-tab-${l}`}
          >
            <span className="block text-base font-bold leading-tight">{l}</span>
            <span className="block text-xs leading-tight">{tracksOf(language.id, l).length} dinleme</span>
          </button>
        ))}
      </div>
      <LevelAudioBox language={language.id} level={level} testId="listening-audio" />
      <ul className="mt-3 grid gap-3" data-testid="listening-tracks">
        {tracks.map((track) => {
          const done = Boolean(progress.tracks[track.id]);
          return (
            <li key={track.id}>
              <button
                type="button"
                onClick={() => onOpen(track.id)}
                className={`flex w-full items-start gap-3 rounded-[14px] border-[1.5px] bg-[var(--card)] p-3 text-left hover:border-[var(--main)] ${done ? 'border-[#9ccfb0]' : 'border-[var(--line)]'}`}
                data-testid={`track-${track.id}`}
                data-done={done ? 'yes' : 'no'}
              >
                <span className="text-3xl" aria-hidden="true">{KIND_ICON[track.kind]}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold" lang={language.id}>{track.number}. {track.title}</span>
                  <span className="block text-[15px] text-[var(--muted)]">{track.kind} · {track.situation}</span>
                  <span className={`mt-1 block text-sm font-semibold ${done ? 'text-[#1d6b42]' : 'text-[var(--main)]'}`} data-testid={`track-status-${track.id}`}>
                    {done ? 'Bitti ✓ · tekrar dinle' : 'Dinle'}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {laterNote(levels) && <p className="mt-4 text-center text-sm text-[var(--muted)]" data-testid="listening-later-note">{laterNote(levels)}</p>}
    </section>
  );
}

/** The player: one <audio> per speed (the two recordings), play / pause, 5 seconds back, a seek bar, and one-sentence play. */
function usePlayer(track: Track) {
  const audio = useRef<HTMLAudioElement>(null);
  const stopAt = useRef<number | null>(null);
  const resumeAt = useRef<{ time: number; play: boolean } | null>(null);
  const [speed, setSpeed] = useState<Speed>(defaultSpeed(track.level));
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);
  const timings = TIMINGS[track.id]?.[speed] ?? [];

  useEffect(() => {
    if (!playing) return undefined;
    let frame = 0;
    const tick = () => {
      const el = audio.current;
      if (el) {
        setTime(el.currentTime);
        if (stopAt.current !== null && el.currentTime >= stopAt.current) {
          el.pause();
          stopAt.current = null;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const play = (from?: number, until?: number) => {
    const el = audio.current;
    if (!el) return;
    if (from !== undefined) {
      el.currentTime = from;
      setTime(from);
    }
    stopAt.current = until ?? null;
    void el.play().catch(() => setFailed(true));
  };

  const controls = {
    toggle: () => (audio.current?.paused ? play() : audio.current?.pause()),
    back5: () => {
      const el = audio.current;
      if (el) {
        el.currentTime = Math.max(0, el.currentTime - 5);
        setTime(el.currentTime);
      }
    },
    seek: (to: number) => {
      const el = audio.current;
      if (el) {
        el.currentTime = to;
        setTime(to);
      }
    },
    sentence: (i: number) => play(timings[i][0], timings[i][1] + 0.05),
    /** Same sentence, other recording: start where that sentence starts in the other speed. */
    changeSpeed: (next: Speed) => {
      if (next === speed) return;
      const el = audio.current;
      const i = sentenceAt(timings, el?.currentTime ?? 0);
      const other = TIMINGS[track.id]?.[next] ?? [];
      resumeAt.current = { time: i > 0 && other[i] ? other[i][0] : 0, play: Boolean(el && !el.paused) };
      stopAt.current = null;
      setSpeed(next);
    },
  };

  const element = (
    <audio
      ref={audio}
      src={`${import.meta.env.BASE_URL}${audioPath(track.id, speed)}`}
      preload="metadata"
      onLoadedMetadata={(e) => {
        const el = e.currentTarget;
        setDuration(el.duration);
        setFailed(false);
        const resume = resumeAt.current;
        resumeAt.current = null;
        if (resume) {
          el.currentTime = resume.time;
          setTime(resume.time);
          if (resume.play) void el.play().catch(() => setFailed(true));
        } else setTime(0);
      }}
      onPlay={() => setPlaying(true)}
      onPause={() => {
        setPlaying(false);
        setTime(audio.current?.currentTime ?? 0);
      }}
      onEnded={() => setPlaying(false)}
      onError={() => setFailed(true)}
      data-testid="audio"
      data-speed={speed}
    />
  );
  const current = playing || time > 0 ? sentenceAt(timings, time) : -1;
  return { element, speed, playing, time, duration, failed, current, controls };
}

type Player = ReturnType<typeof usePlayer>;

function PlayerCard({ player }: { player: Player }) {
  const { speed, playing, time, duration, failed, controls } = player;
  return (
    <div className="sticky top-2 z-10 mt-3 rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-3.5 shadow-[0_4px_16px_rgba(27,36,56,.08)]" data-testid="player">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={controls.toggle}
          className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[var(--main)] text-2xl text-white hover:bg-[var(--main-dark)]"
          aria-label={playing ? 'Durdur' : 'Dinle'}
          data-testid="button-play"
          data-playing={playing ? 'yes' : 'no'}
        >
          <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span>
        </button>
        <div className="min-w-0 flex-1">
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(time, duration || 0)}
            onChange={(e) => controls.seek(Number(e.currentTarget.value))}
            className="w-full accent-[var(--main)]"
            aria-label="Kayıtta ilerle"
            data-testid="audio-seek"
          />
          <p className="flex justify-between text-[13px] text-[var(--muted)]" data-testid="audio-time">
            <span>{clock(time)}</span>
            <span>{duration ? clock(duration) : '–:––'}</span>
          </p>
        </div>
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <button type="button" onClick={controls.back5} className="min-h-11 rounded-[10px] border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 font-semibold text-[var(--main)] hover:border-[var(--main)]" data-testid="button-back5">
          ↺ 5 sn geri
        </button>
        <div className="ml-auto flex overflow-hidden rounded-[10px] border-[1.5px] border-[var(--line)]" role="group" aria-label="Hız">
          {(['slow', 'natural'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => controls.changeSpeed(s)}
              aria-pressed={speed === s}
              className={`min-h-11 px-3 font-semibold ${speed === s ? 'bg-[var(--main)] text-white' : 'bg-[var(--card)] text-[var(--main)] hover:bg-[var(--soft)]'}`}
              data-testid={`button-speed-${s}`}
            >
              {s === 'slow' ? 'Yavaş' : 'Doğal'}
            </button>
          ))}
        </div>
      </div>
      {failed && (
        <p className="mt-2 text-[15px] font-semibold text-[#b3261e]" role="alert" data-testid="audio-error">
          Kayıt açılamadı. İnternet bağlantını kontrol edip yeniden dene (bir kez dinlenen kayıt sonra internetsiz de çalışır).
        </p>
      )}
      {player.element}
    </div>
  );
}

function Transcript({ track, language, player, selected, onWord }: {
  track: Track;
  language: Language;
  player: Player;
  selected: string | null;
  onWord: (key: string) => void;
}) {
  const spoken = spokenSentences(track);
  return (
    <Card className="mt-3 grid gap-3 sm:p-5" testId="transcript">
      {track.lines.map((line, li) => (
        <div key={li} data-testid={`transcript-line-${li}`}>
          {(li === 0 || Object.keys(track.voices).length > 1) && (
            <p className="text-sm font-bold text-[var(--main)]">{line.speaker}</p>
          )}
          <p className="text-[18px] leading-[1.75]" lang={language.id}>
            {spoken.map((s, si) => (s.line !== li ? null : (
              <Fragment key={si}>
                <span className={`rounded-[6px] ${player.current === si ? 'bg-[#fdf0cc]' : ''}`} data-testid={`sentence-${si}`} data-current={player.current === si ? 'yes' : 'no'}>
                  <button
                    type="button"
                    onClick={() => player.controls.sentence(si)}
                    className="mr-1 inline-grid h-7 w-7 translate-y-[-2px] place-items-center rounded-full bg-[var(--soft)] align-middle text-xs text-[var(--main)] hover:bg-[var(--main)] hover:text-white"
                    aria-label={`Bu cümleyi dinle (${si + 1})`}
                    data-testid={`button-sentence-${si}`}
                  >
                    ▶
                  </button>
                  {s.text.split(GLOSS_MARK).map((part, i) =>
                    i % 2 ? (
                      <button
                        key={i}
                        type="button"
                        onClick={() => onWord(part)}
                        aria-label={`${part}: anlamını göster`}
                        aria-expanded={selected === part}
                        className={`rounded-[4px] font-semibold text-[var(--main)] underline decoration-[var(--cta-dark)] decoration-dotted decoration-2 underline-offset-[5px] ${selected === part ? 'bg-[#fdf4dc]' : 'hover:bg-[var(--soft)]'}`}
                        data-testid={`gloss-${keyId(part)}`}
                      >
                        {part}
                      </button>
                    ) : (
                      <Fragment key={i}>{part}</Fragment>
                    ),
                  )}
                </span>{' '}
              </Fragment>
            )))}
          </p>
        </div>
      ))}
    </Card>
  );
}

export function TrackView({ language, track, total, inDeck, onAdd, onFinish, onBack }: {
  language: Language;
  track: Track;
  /** Tracks in this level. */
  total: number;
  inDeck: (key: string) => boolean;
  onAdd: (key: string) => void;
  onFinish: (correct: number) => void;
  onBack: () => void;
}) {
  const player = usePlayer(track);
  const [selected, setSelected] = useState<string | null>(null);
  const [showText, setShowText] = useState(false);
  const [answers, setAnswers] = useState<(number | null)[]>(track.questions.map(() => null));
  const gloss = selected ? track.glosses[selected] : undefined;
  const allAnswered = answers.every((a) => a !== null);
  const correct = answers.filter((a, i) => a === track.questions[i].answer).length;
  const speakers = Object.keys(track.voices);
  const choose = (q: number, i: number) => {
    if (answers[q] !== null) return;
    setAnswers(answers.map((a, k) => (k === q ? i : a)));
  };
  return (
    <section data-testid="track-view" className={gloss ? 'pb-56' : ''}>
      <BackLink onClick={onBack} testId="button-track-back">Dinlemeler</BackLink>
      <p className="text-sm font-semibold text-[var(--muted)]" data-testid="track-counter">{track.level} · Dinleme {track.number} / {total}</p>
      <h1 className="mt-1 text-2xl font-bold" lang={language.id} data-testid="track-title">{track.title}</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]" data-testid="track-situation">
        {track.kind} · {track.situation} {speakers.length > 1 ? `Konuşanlar: ${speakers.join(', ')}.` : `Konuşan: ${speakers[0]}.`}
      </p>
      <p className="mt-3 rounded-[10px] bg-[var(--soft)] px-3 py-2.5 text-[15px] text-[var(--ink)]" data-testid="listening-tip">
        Önce soruları oku, sonra dinle. İstediğin kadar tekrar dinleyebilirsin; zorlanırsan “Yavaş”ı seç.
      </p>
      <PlayerCard player={player} />

      <h2 className="mt-6 text-lg font-bold">Sorular</h2>
      <p className="text-[15px] text-[var(--muted)]">Duyduğuna göre doğru seçeneğe dokun.</p>
      <QuestionList questions={track.questions} answers={answers} language={language} onChoose={choose} />

      <h2 className="mt-6 text-lg font-bold">Dinleme metni</h2>
      {allAnswered ? (
        <>
          <p className="text-[15px] text-[var(--muted)]">Bir cümlenin başındaki ▶ düğmesine dokun: o cümle tekrar çalar. Altı noktalı çizili kelimeye dokun: anlamı çıkar.</p>
          <Button className="mt-2 w-full sm:w-auto" testId="button-show-transcript" onClick={() => setShowText(!showText)}>
            {showText ? 'Metni gizle' : '📄 Metni göster'}
          </Button>
          {showText && <Transcript track={track} language={language} player={player} selected={selected} onWord={setSelected} />}
          <Button kind="cta" className="mt-5 w-full" testId="button-finish-track" onClick={() => onFinish(correct)}>Dinlemeyi bitir</Button>
        </>
      ) : (
        <p className="text-[15px] text-[var(--muted)]" data-testid="finish-hint">Üç soruyu da cevaplayınca dinleme metni ve “Dinlemeyi bitir” düğmesi çıkar.</p>
      )}

      {gloss && selected && (
        <WordPanel language={language} wordKey={selected} gloss={gloss} inDeck={inDeck(selected)} onAdd={() => onAdd(selected)} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}

export function TrackDone({ language, track, next, correct, week, deckCount, onNext, onList, onDeck }: {
  language: Language;
  track: Track;
  next: Track | undefined;
  correct: number;
  week: Week;
  deckCount: number;
  onNext: () => void;
  onList: () => void;
  onDeck: () => void;
}) {
  const total = track.questions.length;
  const pose: MentiPose = correct === total ? 'cheer' : correct > 0 ? 'encourage' : 'comfort';
  const text = correct === total
    ? `${total} sorunun ${total}’ü de doğru. Harika dinledin!`
    : correct > 0
      ? `${total} sorudan ${correct} doğru. Metni açıp zor cümleleri bir kez daha dinleyebilirsin.`
      : 'Bu sefer sorular zor geldi; sorun değil. “Yavaş” hızda bir kez daha dinleyebilirsin.';
  return (
    <section data-testid="track-done">
      <BackLink onClick={onList} testId="button-done-top-back">Dinlemeler</BackLink>
      <Hero pose={pose} title="Dinlemeyi bitirdin!" text={text} testId="track-done-hero" />
      <p className="mt-3 text-center text-sm text-[var(--muted)]" data-testid="track-done-saved"><span lang={language.id}>{track.title}</span> · Dinleme {track.number}: kaydedildi.</p>
      <div className="mt-4"><WeekCard week={week} /></div>
      {next && (
        <Button kind="cta" className="mt-4 w-full" testId="button-next-track" onClick={onNext}>
          <span>Sonraki dinleme: <span lang={language.id}>{next.title}</span></span>
        </Button>
      )}
      <Button className="mt-3 w-full" testId="button-done-tracks" onClick={onList}>Dinlemelere dön</Button>
      <Button className="mt-3 w-full" testId="button-done-deck" onClick={onDeck}>Kelime destem ({deckCount} kelime)</Button>
    </section>
  );
}
