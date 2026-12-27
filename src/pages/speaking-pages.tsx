// Stage D6a: speaking without AI (no live AI, no speech recognition, no scores). The speaking page (level tabs, shadowing
// and "30 saniye konuş"), shadowing a listening track sentence by sentence (listen, record yourself, compare), a
// 30-second task (helper phrases, timer, listen to yourself, self-check, then the model answer), and the "finished"
// screen. The learner's recordings stay in memory on this device only; progress is saved only when "bitir" is tapped.
import { LevelAudioBox } from '../audio/level-audio-box';
import { chatsOf } from '../speaking/chats';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Card, Hero } from '../components/ui';
import type { Language, Level } from '../languages';
import { audioPath, spokenSentences, type Speed, type Track } from '../listening/listening-types';
import { defaultSpeed, tracksOf } from '../listening/listening';
import { TIMINGS } from '../listening/timings';
import { plain } from '../reading/reading-types';
import { SELF_CHECK, SHADOW_SECONDS, TASK_SECONDS, type SpeakingTask } from '../speaking/speaking-types';
import { speakingLevels, tasksOf } from '../speaking/speaking';
import type { SpeakingProgress } from '../speaking/speaking-progress';
import { useRecorder, type RecorderStatus } from '../speaking/use-recorder';
import { BackLink } from './grammar-pages';
import { clock } from './listening-pages';
import { WeekCard } from './week-card';
import type { Week } from '../words/week';

const KIND_ICON = { Konuşma: '💬', Mesaj: '📱', Duyuru: '📢', Anlatım: '🎙️' } as const;

export const PRIVACY_TEXT =
  'Burada puan yok, seni kimse değerlendirmiyor. Dinle, kendi sesini kaydet, ikisini karşılaştır. Ses kaydın sadece bu sayfa açıkken durur ve hiçbir yere gönderilmez.';

function ListButton({ testId, done, icon, title, note, status, lang, onClick }: {
  testId: string;
  done: boolean;
  icon: string;
  title: string;
  note: string;
  status: string;
  lang?: string;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={`flex w-full items-start gap-3 rounded-[14px] border-[1.5px] bg-[var(--card)] p-3 text-left hover:border-[var(--main)] ${done ? 'border-[#9ccfb0]' : 'border-[var(--line)]'}`}
        data-testid={testId}
        data-done={done ? 'yes' : 'no'}
      >
        <span className="text-3xl" aria-hidden="true">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold" lang={lang}>{title}</span>
          <span className="block text-[15px] text-[var(--muted)]">{note}</span>
          <span className={`mt-1 block text-sm font-semibold ${done ? 'text-[#1d6b42]' : 'text-[var(--main)]'}`} data-testid={`${testId}-status`}>{status}</span>
        </span>
      </button>
    </li>
  );
}

export function SpeakingList({ language, level, onLevel, progress, unreadable, onShadow, onTask, onChats, onBack }: {
  language: Language;
  level: Level;
  onLevel: (level: Level) => void;
  progress: SpeakingProgress;
  unreadable: boolean;
  onShadow: (trackId: string) => void;
  onTask: (taskId: string) => void;
  /** Stage F3a: the "Sıra sende" chats of a level (Oyunlar page). */
  onChats: (level: Level) => void;
  onBack: () => void;
}) {
  const levels = speakingLevels(language.id);
  const chats = chatsOf(language.id, level);
  const tracks = tracksOf(language.id, level);
  const tasks = tasksOf(language.id, level);
  return (
    <section data-testid="speaking-list">
      <BackLink onClick={onBack} testId="button-speaking-back">{language.name} sayfası</BackLink>
      <h1 className="mt-1 text-2xl font-bold">Konuşma</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]" data-testid="speaking-privacy">{PRIVACY_TEXT}</p>
      {unreadable && (
        <Card className="mt-3 border-[#b3261e]" testId="speaking-unreadable-note">
          <p className="text-[15px] leading-relaxed">Bu cihazda açamadığımız eski bir konuşma kaydı var. Ona dokunmadık ama bu ziyarette bitirdiklerin kaydedilmeyecek.</p>
        </Card>
      )}
      <div className="mt-4 flex gap-2" role="tablist" aria-label="Seviye">
        {levels.map((l) => {
          const count = tasksOf(language.id, l).length;
          const small = count ? `${count} görev` : `${tracksOf(language.id, l).length} dinleme`;
          return (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={l === level}
              onClick={() => onLevel(l)}
              aria-label={`${l}, ${small}`}
              className={`min-h-12 flex-1 basis-0 rounded-[12px] px-2 py-1 text-center sm:max-w-36 ${l === level ? 'bg-[var(--main)] text-white' : 'border-[1.5px] border-[var(--line)] bg-[var(--card)] text-[var(--main)] hover:border-[var(--main)]'}`}
              data-testid={`speaking-tab-${l}`}
            >
              <span className="block text-base font-bold leading-tight">{l}</span>
              <span className="block text-xs leading-tight">{small}</span>
            </button>
          );
        })}
      </div>
      <LevelAudioBox language={language.id} level={level} testId="speaking-audio" />
      {chats.length > 0 && (
        <Card className="mt-3 flex flex-wrap items-center justify-between gap-3" testId="speaking-chat-link">
          <p className="text-[15px]"><b><span aria-hidden="true">💬 </span>Sohbet oyunu: Sıra sende</b><br /><span className="text-[var(--muted)]">Biri sana soru sorsun, sen sesli cevap ver. {level} için {chats.length} sohbet var.</span></p>
          <Button testId="button-speaking-chats" onClick={() => onChats(level)}>Sohbetlere git</Button>
        </Card>
      )}

      <h2 className="mt-6 text-xl font-bold">1. Gölge konuşma (dinle ve tekrar et)</h2>
      <p className="text-[15px] text-[var(--muted)]">Bir dinleme seç. Her cümleyi dinle, aynısını sen de söyle, sonra kendi sesine kulak ver.</p>
      <ul className="mt-3 grid gap-3" data-testid="shadow-tracks">
        {tracks.map((track) => {
          const done = Boolean(progress.shadow[track.id]);
          return (
            <ListButton
              key={track.id}
              testId={`shadow-${track.id}`}
              done={done}
              icon={KIND_ICON[track.kind]}
              title={`${track.number}. ${track.title}`}
              lang={language.id}
              note={`${spokenSentences(track).length} cümle · ${track.kind}`}
              status={done ? 'Bitti ✓ · tekrar et' : 'Başla'}
              onClick={() => onShadow(track.id)}
            />
          );
        })}
      </ul>

      <h2 className="mt-7 text-xl font-bold">2. 30 saniye konuş</h2>
      <p className="text-[15px] text-[var(--muted)]">Bir konu ve birkaç yardımcı ifade alırsın, 30 saniye konuşursun. Sonra önce kendini, sonra örnek cevabı dinle.</p>
      {tasks.length ? (
        <ul className="mt-3 grid gap-3" data-testid="speaking-tasks">
          {tasks.map((task, i) => {
            const done = Boolean(progress.tasks[task.id]);
            return (
              <ListButton
                key={task.id}
                testId={`task-${task.id}`}
                done={done}
                icon={task.icon}
                title={`${i + 1}. ${task.title}`}
                note={task.task}
                status={done ? 'Bitti ✓ · tekrar konuş' : 'Başla'}
                onClick={() => onTask(task.id)}
              />
            );
          })}
        </ul>
      ) : (
        <p className="mt-3 rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-4 text-[15px] text-[var(--muted)]" data-testid="speaking-later-note">
          {level} için 30 saniye görevleri sonraki aşamada eklenecek. Şimdilik bu seviyede gölge konuşma yapabilirsin.
        </p>
      )}
    </section>
  );
}

/** One <audio> for a model recording: plays the whole file or one sentence (start–end), then calls `after`. */
function useModelAudio(src: string) {
  const audio = useRef<HTMLAudioElement>(null);
  const stopAt = useRef<number | null>(null);
  const after = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    let frame = 0;
    const tick = () => {
      const el = audio.current;
      if (el && stopAt.current !== null && el.currentTime >= stopAt.current) {
        stopAt.current = null;
        el.pause();
        const next = after.current;
        after.current = null;
        next?.();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const play = (from = 0, until?: number, then?: () => void) => {
    const el = audio.current;
    if (!el) return;
    stopAt.current = until ?? null;
    after.current = then ?? null;
    const go = () => {
      el.currentTime = from;
      void el.play().catch(() => setFailed(true));
    };
    if (el.readyState >= 1) go();
    else {
      el.addEventListener('loadedmetadata', go, { once: true });
      el.load();
    }
  };
  const pause = () => {
    stopAt.current = null;
    after.current = null;
    audio.current?.pause();
  };

  const element = (
    <audio
      ref={audio}
      src={src}
      preload="metadata"
      onPlay={() => {
        setPlaying(true);
        setFailed(false);
      }}
      onPause={() => setPlaying(false)}
      onEnded={() => {
        setPlaying(false);
        const next = after.current;
        after.current = null;
        stopAt.current = null;
        next?.();
      }}
      onError={() => setFailed(true)}
      data-testid="model-audio"
    />
  );
  return { element, playing, failed, play, pause };
}

function SpeedSwitch({ speed, onSpeed }: { speed: Speed; onSpeed: (s: Speed) => void }) {
  return (
    <div className="flex overflow-hidden rounded-[10px] border-[1.5px] border-[var(--line)]" role="group" aria-label="Hız">
      {(['slow', 'natural'] as const).map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onSpeed(s)}
          aria-pressed={speed === s}
          className={`min-h-12 px-4 font-semibold ${speed === s ? 'bg-[var(--main)] text-white' : 'bg-[var(--card)] text-[var(--main)] hover:bg-[var(--soft)]'}`}
          data-testid={`button-speed-${s}`}
        >
          {s === 'slow' ? 'Yavaş' : 'Doğal'}
        </button>
      ))}
    </div>
  );
}

function AudioError({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p className="mt-2 text-[15px] font-semibold text-[#b3261e]" role="alert" data-testid="audio-error">
      Kayıt açılamadı. İnternet bağlantını kontrol edip yeniden dene (bir kez dinlenen kayıt sonra internetsiz de çalışır).
    </p>
  );
}

/** Turkish help when the microphone cannot be used. */
function MicNote({ status }: { status: RecorderStatus }) {
  if (status !== 'denied' && status !== 'unsupported') return null;
  return (
    <p className="mt-3 rounded-[10px] bg-[#fdf0cc] px-3 py-2.5 text-[15px] leading-relaxed text-[var(--ink)]" role="status" data-testid="mic-note" data-reason={status}>
      {status === 'denied'
        ? 'Mikrofona ulaşamadım. İzin vermek için adres çubuğundaki kilit simgesine dokun, “Mikrofon”u “İzin ver” yap ve sayfayı yenile. Kayıt olmadan da sesli söyleyerek çalışabilirsin.'
        : 'Bu tarayıcı ses kaydı yapamıyor. Chrome ya da Safari’nin yeni sürümünü dene. Kayıt olmadan da sesli söyleyerek çalışabilirsin.'}
    </p>
  );
}

function RecordButton({ status, elapsed, max, label, onStart, onStop }: {
  status: RecorderStatus;
  elapsed: number;
  max: number;
  label: ReactNode;
  onStart: () => void;
  onStop: () => void;
}) {
  if (status === 'recording') {
    return (
      <button
        type="button"
        onClick={onStop}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-[#b3261e] px-5 text-base font-bold text-white hover:bg-[#8f1e18]"
        data-testid="button-record"
        data-state="recording"
      >
        <span aria-hidden="true">●</span> Kaydı durdur · {clock(elapsed)} / {clock(max)}
      </button>
    );
  }
  return (
    <Button kind="main" testId="button-record" data-state={status} disabled={status === 'asking' || status === 'denied' || status === 'unsupported'} onClick={onStart}>
      {status === 'asking' ? 'Mikrofon izni bekleniyor…' : label}
    </Button>
  );
}

export function ShadowView({ language, track, onFinish, onBack }: {
  language: Language;
  track: Track;
  onFinish: () => void;
  onBack: () => void;
}) {
  const sentences = spokenSentences(track);
  const [index, setIndex] = useState(0);
  const [speed, setSpeed] = useState<Speed>(defaultSpeed(track.level));
  const model = useModelAudio(`${import.meta.env.BASE_URL}${audioPath(track.id, speed)}`);
  const recorder = useRecorder(SHADOW_SECONDS);
  const mine = useRef<HTMLAudioElement>(null);
  const timing = TIMINGS[track.id]?.[speed]?.[index];
  const sentence = sentences[index];
  const last = index === sentences.length - 1;
  const several = Object.keys(track.voices).length > 1;

  const playSentence = (then?: () => void) => timing && model.play(timing[0], timing[1] + 0.05, then);
  const playMine = () => {
    const el = mine.current;
    if (!el) return;
    el.currentTime = 0;
    void el.play().catch(() => undefined);
  };
  const go = (next: number) => {
    model.pause();
    recorder.clear();
    setIndex(next);
  };

  return (
    <section data-testid="shadow-view">
      <BackLink onClick={onBack} testId="button-shadow-back">Konuşma</BackLink>
      <p className="text-sm font-semibold text-[var(--muted)]" data-testid="shadow-counter">
      {track.level} · Gölge konuşma · <span lang={language.id}>{track.title}</span>
      </p>
      <div className="mt-3 flex gap-1" aria-hidden="true">
        {sentences.map((_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i < index ? 'bg-[#1d6b42]' : i === index ? 'bg-[var(--main)]' : 'bg-[var(--line)]'}`} />
        ))}
      </div>
      <p className="mt-2 text-[15px] text-[var(--muted)]" data-testid="shadow-position">Cümle {index + 1} / {sentences.length}</p>

      <Card className="mt-3 sm:p-5" testId="shadow-sentence-card">
        {several && <p className="inline-block rounded-full bg-[var(--soft)] px-3 py-1 text-sm font-bold text-[var(--main)]" data-testid="shadow-speaker">{sentence.speaker}</p>}
        <p className="mt-2 text-2xl font-bold leading-snug" lang={language.id} data-testid="shadow-sentence">{plain(sentence.text)}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button kind="main" testId="button-shadow-listen" onClick={() => (model.playing ? model.pause() : playSentence())}>
            <span aria-hidden="true">{model.playing ? '❚❚' : '▶'}</span> {model.playing ? 'Durdur' : 'Dinle'}
          </Button>
          <SpeedSwitch speed={speed} onSpeed={(s) => { model.pause(); setSpeed(s); }} />
        </div>
        <AudioError show={model.failed} />
        {model.element}
      </Card>

      <Card className="mt-3" testId="shadow-record">
        <h2 className="text-lg font-bold">Şimdi sen söyle</h2>
        <p className="text-[15px] text-[var(--muted)]">Kayda dokun, cümleyi söyle, bitince tekrar dokun (en fazla {SHADOW_SECONDS} saniye).</p>
        <div className="mt-3">
          <RecordButton status={recorder.status} elapsed={recorder.elapsed} max={SHADOW_SECONDS} label={<><span aria-hidden="true">●</span> Kaydet</>} onStart={() => { model.pause(); void recorder.start(); }} onStop={recorder.stop} />
        </div>
        <MicNote status={recorder.status} />
      </Card>

      {recorder.status === 'ready' && recorder.url && (
        <Card className="mt-3" testId="shadow-compare">
          <h2 className="text-lg font-bold">Karşılaştır</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button testId="button-play-mine" onClick={() => { model.pause(); playMine(); }}><span aria-hidden="true">▶</span> Benim sesim</Button>
            <Button testId="button-play-both" onClick={() => { mine.current?.pause(); playSentence(playMine); }}><span aria-hidden="true">▶</span> Önce örnek, sonra ben</Button>
            <Button testId="button-record-again" onClick={() => { model.pause(); recorder.clear(); }}><span aria-hidden="true">↺</span> Tekrar kaydet</Button>
          </div>
          <audio ref={mine} src={recorder.url} data-testid="my-audio" />
        </Card>
      )}

      <div className="mt-4 flex gap-3">
        <Button className="shrink-0" testId="button-shadow-prev" disabled={index === 0} onClick={() => go(index - 1)}>← Önceki</Button>
        {last ? (
          <Button kind="cta" className="flex-1" testId="button-finish-shadow" onClick={() => { model.pause(); recorder.clear(); onFinish(); }}>Gölge konuşmayı bitir</Button>
        ) : (
          <Button kind="cta" className="flex-1" testId="button-shadow-next" onClick={() => go(index + 1)}>Sonraki cümle →</Button>
        )}
      </div>
    </section>
  );
}

export function TaskView({ language, task, number, total, onFinish, onBack }: {
  language: Language;
  task: SpeakingTask;
  number: number;
  total: number;
  onFinish: () => void;
  onBack: () => void;
}) {
  const recorder = useRecorder(TASK_SECONDS);
  const [speed, setSpeed] = useState<Speed>(defaultSpeed(task.level));
  const model = useModelAudio(`${import.meta.env.BASE_URL}${audioPath(task.id, speed)}`);
  const mine = useRef<HTMLAudioElement>(null);
  const [checks, setChecks] = useState<boolean[]>(SELF_CHECK.map(() => false));
  const [showText, setShowText] = useState(false);
  // Without a microphone the learner can still speak aloud with the 30-second timer (nothing is recorded).
  const [silent, setSilent] = useState<{ began: number; elapsed: number; running: boolean } | null>(null);
  const [tried, setTried] = useState(false);
  const noMic = recorder.status === 'denied' || recorder.status === 'unsupported';

  useEffect(() => {
    if (recorder.status === 'ready') setTried(true);
  }, [recorder.status]);
  useEffect(() => {
    if (!silent?.running) return undefined;
    const id = window.setInterval(() => {
      const elapsed = Math.min(TASK_SECONDS, (Date.now() - silent.began) / 1000);
      if (elapsed >= TASK_SECONDS) {
        setSilent({ ...silent, elapsed, running: false });
        setTried(true);
      } else setSilent({ ...silent, elapsed });
    }, 200);
    return () => window.clearInterval(id);
  }, [silent]);

  const elapsed = silent ? silent.elapsed : recorder.elapsed;
  const running = recorder.status === 'recording' || Boolean(silent?.running);
  const full = elapsed >= TASK_SECONDS - 0.05;
  // This try is over (recording ready or the silent timer stopped); `tried` stays true after "Yeniden dene".
  const over = recorder.status === 'ready' || Boolean(silent && !silent.running);
  const again = () => {
    model.pause();
    mine.current?.pause();
    recorder.clear();
    setSilent(null);
  };

  return (
    <section data-testid="task-view">
      <BackLink onClick={onBack} testId="button-task-back">Konuşma</BackLink>
      <p className="text-sm font-semibold text-[var(--muted)]" data-testid="task-counter">{task.level} · 30 saniye konuş · {number} / {total}</p>
      <h1 className="mt-1 text-2xl font-bold" data-testid="task-title">{task.title}</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]" data-testid="task-text">{task.task}</p>

      <Card className="mt-3" testId="task-phrases">
        <h2 className="font-bold">Yardımcı ifadeler</h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          {task.phrases.map((p) => (
            <li key={p} className="rounded-[10px] border-[1.5px] border-dashed border-[#b9c4d8] px-3 py-1.5 text-[16px]" lang={language.id}>{p}</li>
          ))}
        </ul>
      </Card>

      <Card className="mt-3 text-center sm:p-5" testId="task-timer">
        <p className="text-5xl font-bold tabular-nums text-[var(--main)]" data-testid="task-clock" aria-live="off">{clock(elapsed)}</p>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[var(--line)]" aria-hidden="true">
          <div className="h-full rounded-full bg-[var(--main)]" style={{ width: `${(elapsed / TASK_SECONDS) * 100}%` }} />
        </div>
        <p className="mt-3 text-[15px] text-[var(--muted)]" data-testid="task-timer-note" role="status">
          {running
            ? `Konuş! ${TASK_SECONDS} saniye dolunca ${silent ? 'süre' : 'kayıt'} kendiliğinden durur.`
            : over
              ? silent ? 'Süre doldu. Aferin, sesli söyledin!' : full ? 'Süre doldu. Kaydın hazır.' : 'Kaydın hazır.'
              : `Hazır olunca başla. ${TASK_SECONDS} saniye konuşacaksın, arada durup düşünebilirsin.`}
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-3">
          {!over && !noMic && (
            <RecordButton status={recorder.status} elapsed={recorder.elapsed} max={TASK_SECONDS} label={<><span aria-hidden="true">●</span> Kaydı başlat</>} onStart={() => { model.pause(); void recorder.start(); }} onStop={recorder.stop} />
          )}
          {!over && noMic && (
            silent?.running ? (
              <Button kind="main" testId="button-silent-stop" onClick={() => { setSilent({ ...silent, running: false }); setTried(true); }}>Bitirdim</Button>
            ) : (
              <Button kind="main" testId="button-silent-start" onClick={() => setSilent({ began: Date.now(), elapsed: 0, running: true })}>Süreyi başlat (kayıtsız)</Button>
            )
          )}
          {over && recorder.url && (
            <Button kind="main" testId="button-play-mine" onClick={() => { model.pause(); if (mine.current) { mine.current.currentTime = 0; void mine.current.play().catch(() => undefined); } }}>
              <span aria-hidden="true">▶</span> Kendimi dinle
            </Button>
          )}
          {over && <Button testId="button-try-again" onClick={again}><span aria-hidden="true">↺</span> Yeniden dene</Button>}
        </div>
        {!over && <MicNote status={recorder.status} />}
        {recorder.url && <audio ref={mine} src={recorder.url} data-testid="my-audio" />}
      </Card>

      <Card className="mt-3" testId="task-self-check">
        <h2 className="font-bold">Kendine sor <span className="font-normal text-[var(--muted)]">(yalnızca senin için, kaydedilmez)</span></h2>
        <ul className="mt-2 grid gap-1">
          {SELF_CHECK.map((text, i) => (
            <li key={text}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[16px]">
                <input type="checkbox" className="h-6 w-6 shrink-0 accent-[var(--main)]" checked={checks[i]} onChange={() => setChecks(checks.map((c, k) => (k === i ? !c : c)))} data-testid={`self-check-${i}`} />
                {text}
              </label>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-3" testId="task-model">
        <h2 className="font-bold">Örnek cevap {!tried && <span className="font-normal text-[var(--muted)]">(kendin denedikten sonra açılır)</span>}</h2>
        {tried ? (
          <>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button kind="main" testId="button-model-listen" onClick={() => (model.playing ? model.pause() : (mine.current?.pause(), model.play(0)))}>
                <span aria-hidden="true">{model.playing ? '❚❚' : '▶'}</span> {model.playing ? 'Durdur' : 'Örnek cevabı dinle'}
              </Button>
              <SpeedSwitch speed={speed} onSpeed={(s) => { model.pause(); setSpeed(s); }} />
              <Button testId="button-model-text" onClick={() => setShowText(!showText)}>{showText ? 'Metni gizle' : 'Metni göster'}</Button>
            </div>
            {showText && <p className="mt-3 rounded-[10px] bg-[var(--soft)] p-3 text-[17px] leading-relaxed" lang={language.id} data-testid="model-text">{task.model.text}</p>}
            <AudioError show={model.failed} />
          </>
        ) : (
          <p className="mt-1 text-[15px] text-[var(--muted)]" data-testid="model-locked">Önce sen konuş, örnek cevap sonra açılır. Kendi cümlelerini kurmayı denemen önemli.</p>
        )}
        {model.element}
      </Card>

      <Button kind="cta" className="mt-4 w-full" testId="button-finish-task" disabled={!tried} onClick={() => { again(); onFinish(); }}>Görevi bitir</Button>
      {!tried && <p className="mt-2 text-center text-sm text-[var(--muted)]" data-testid="finish-task-hint">Bir kez konuşunca “Görevi bitir” açılır.</p>}
    </section>
  );
}

export function SpeakingDone({ language, title, saved, savedLang, nextLabel, week, onNext, onList }: {
  language: Language;
  title: string;
  saved: string;
  /** The saved line is in the learning language (a track title). */
  savedLang: boolean;
  nextLabel: string | undefined;
  week: Week;
  onNext: () => void;
  onList: () => void;
}) {
  return (
    <section data-testid="speaking-done">
      <BackLink onClick={onList} testId="button-done-top-back">Konuşma</BackLink>
      <Hero pose="cheer" title={title} text="Sesli konuşmak en zoru, ama bak bitirdin. İstersen bir daha dene." testId="speaking-done-hero" />
      <p className="mt-3 text-center text-sm text-[var(--muted)]" data-testid="speaking-done-saved"><span lang={savedLang ? language.id : undefined}>{saved}</span> bitti olarak işaretlendi. Ses kaydın saklanmadı.</p>
      <div className="mt-4"><WeekCard week={week} /></div>
      {nextLabel && (
        <Button kind="cta" className="mt-4 w-full" testId="button-speaking-next" onClick={onNext}>{nextLabel}</Button>
      )}
      <Button className="mt-3 w-full" testId="button-speaking-list" onClick={onList}>Konuşmaya dön</Button>
    </section>
  );
}
