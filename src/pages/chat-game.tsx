// Stage F3a: "Sıra sende". Someone asks five questions; the learner listens (the question text opens only with
// "Yazılı göster"), answers aloud (MediaRecorder: the sound stays in memory on this device, never uploaded or saved) and
// then hears the sample answer. No checking of the learner's voice (that would need an online service), no score,
// nothing saved. Without a microphone the learner says the answer aloud and goes on.
import { useState } from 'react';
import { Button, Card, Hero } from '../components/ui';
import type { Language } from '../languages';
import { BackLink } from './grammar-pages';
import { Bubble } from './games-pages';
import { useRecorder } from '../speaking/use-recorder';
import { useRangePlayer } from '../audio/use-range-player';
import { answerSeconds, type Chat } from '../speaking/chat-types';
import { lineRange } from '../speaking/chats';
import { TIMINGS } from '../speaking/chat-timings';
import { audioPath, type Speed } from '../listening/listening-types';
import { defaultSpeed } from '../listening/listening';

const seconds = (s: number) => `0:${String(Math.floor(s)).padStart(2, '0')}`;

export function ChatGame({ language, chat, next, onNext, onBack }: {
  language: Language;
  chat: Chat;
  /** The next chat of the level, if any. */
  next?: Chat;
  onNext: () => void;
  onBack: () => void;
}) {
  const [at, setAt] = useState(0);
  const [heard, setHeard] = useState(false);
  const [shown, setShown] = useState(false);
  const [saidAloud, setSaidAloud] = useState(false);
  const [sample, setSample] = useState(false);
  const [speed, setSpeed] = useState<Speed>(defaultSpeed(chat.level));
  const player = useRangePlayer();
  const maxSeconds = answerSeconds(chat.level);
  const recorder = useRecorder(maxSeconds);
  const mine = useRangePlayer();
  const timings = TIMINGS[chat.id]?.[speed] ?? [];
  const turn = chat.turns[at];

  const playLine = (line: number) => {
    const [a, b] = lineRange(chat, line);
    if (timings[a] && timings[b]) player.play(timings[a][0], timings[b][1]);
  };
  const audioEl = (
    <audio {...player.props} src={`${import.meta.env.BASE_URL}${audioPath(chat.id, speed)}`} data-testid="chat-audio" data-speed={speed} />
  );
  const leave = () => {
    player.stop();
    recorder.clear();
    onBack();
  };

  if (!turn) {
    return (
      <section data-testid="chat-done">
        <BackLink onClick={leave} testId="button-chat-done-back">Oyunlar</BackLink>
        {audioEl}
        <Hero pose="clap" title="Sohbeti bitirdin!" text={`${chat.turns.length} soruya sesli cevap verdin.`} testId="chat-done-hero" />
        <Card className="mt-4" testId="chat-transcript">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">Bütün sohbet</h2>
            <button type="button" className="min-h-11 rounded-[10px] px-2 font-bold text-[var(--main)] underline" onClick={() => (player.playing ? player.stop() : player.play(0))} data-testid="button-chat-play-all">
              {player.playing ? '■ Durdur' : '▶ Baştan dinle'}
            </button>
          </div>
          <div className="mt-2 grid gap-2" lang={language.id}>
            {chat.turns.map((t, i) => (
              <div key={i} className="grid gap-2">
                <p className="max-w-[88%] justify-self-start rounded-[14px] rounded-bl-[4px] bg-[var(--soft)] px-3 py-2"><span className="block text-xs font-bold text-[var(--muted)]" lang="tr">{chat.asker}</span>{t.q}</p>
                <p className="max-w-[88%] justify-self-end rounded-[14px] rounded-br-[4px] border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 py-2"><span className="block text-xs font-bold text-[var(--muted)]" lang="tr">Örnek cevap</span>{t.answer}</p>
              </div>
            ))}
          </div>
        </Card>
        <p className="mt-3 text-center text-sm text-[var(--muted)]">Senin kayıtların cihazından çıkmadı; sayfadan çıkınca silinir.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {next
            ? <Button kind="cta" testId="button-chat-next-chat" onClick={() => { player.stop(); onNext(); }}>Sıradaki sohbet: {next.title}</Button>
            : <Button kind="cta" testId="button-chat-games-cta" onClick={leave}>Başka bir oyun seç</Button>}
          <Button testId="button-chat-games" onClick={leave}>Oyunlara dön</Button>
        </div>
      </section>
    );
  }

  const answered = recorder.status === 'ready' || saidAloud;
  const noMic = recorder.status === 'denied' || recorder.status === 'unsupported';
  const goNext = () => {
    player.stop();
    mine.stop();
    recorder.clear();
    setAt(at + 1);
    setHeard(false);
    setShown(false);
    setSaidAloud(false);
    setSample(false);
  };
  const message = sample ? turn.check
    : answered ? 'Kendi sesini dinle, sonra örnek cevapla karşılaştır.'
      : recorder.status === 'recording' ? 'Konuş, bitince “Durdur”a dokun.'
        : heard ? `Sıra sende: ${chat.asker} cevabını bekliyor.` : 'Önce soruyu dinle, sonra cevap ver.';
  return (
    <section data-testid="chat-game">
      <BackLink onClick={leave} testId="button-chat-back">Oyunlar</BackLink>
      <p className="text-sm font-semibold text-[var(--muted)]" data-testid="chat-counter">{chat.level} · {chat.title} · Soru {at + 1} / {chat.turns.length}</p>
      <h1 className="mt-1 text-2xl font-bold">Sıra sende</h1>
      {audioEl}
      <Card className="mt-3">
        <div className="flex justify-end">
          <div className="flex overflow-hidden rounded-[10px] border-[1.5px] border-[var(--line)]" role="group" aria-label="Hız">
            {(['slow', 'natural'] as const).map((s) => (
              <button key={s} type="button" aria-pressed={speed === s} onClick={() => { player.stop(); setSpeed(s); }}
                className={`min-h-11 px-3 text-sm font-bold text-[var(--main)] ${speed === s ? 'bg-[var(--soft)]' : 'bg-[var(--card)]'}`} data-testid={`button-chat-${s}`}>
                {s === 'slow' ? 'Yavaş' : 'Doğal'}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-2 grid gap-2.5">
          <div className="max-w-[90%] justify-self-start rounded-[14px] rounded-bl-[4px] bg-[var(--soft)] px-3 py-2.5" data-testid="chat-question">
            <span className="block text-xs font-bold text-[var(--muted)]">{chat.asker} soruyor</span>
            {shown || sample ? <span className="block text-[17px]" lang={language.id} data-testid="chat-question-text">{turn.q}</span> : null}
            <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <button type="button" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-[var(--main)]" onClick={() => { setHeard(true); playLine(at * 2); }} data-testid="button-chat-listen">
                <span aria-hidden="true">🔊</span>{heard ? 'Bir daha dinle' : 'Soruyu dinle'}
              </button>
              {!shown && !sample && (
                <button type="button" className="min-h-11 text-sm font-bold text-[var(--main)] underline" onClick={() => setShown(true)} data-testid="button-chat-show-text">Yazılı göster</button>
              )}
            </span>
          </div>
          {answered && (
            <div className="max-w-[90%] justify-self-end rounded-[14px] rounded-br-[4px] border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 py-2.5" data-testid="chat-mine">
              <span className="block text-xs font-bold text-[var(--muted)]">Sen</span>
              {recorder.url ? (
                <>
                  <audio {...mine.props} src={recorder.url} data-testid="chat-my-audio" />
                  <button type="button" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-[var(--main)]" onClick={() => (mine.playing ? mine.stop() : mine.play(0))} data-testid="button-chat-my-answer">
                    <span aria-hidden="true">{mine.playing ? '■' : '▶'}</span>Benim cevabım · {seconds(recorder.elapsed)}
                  </button>
                </>
              ) : <span className="block text-[15px]">Sesli söyledim.</span>}
            </div>
          )}
          {sample && (
            <div className="max-w-[90%] justify-self-end rounded-[14px] rounded-br-[4px] border-[1.5px] border-dashed border-[var(--line)] bg-[var(--card)] px-3 py-2.5" data-testid="chat-sample">
              <span className="block text-xs font-bold text-[var(--muted)]">Örnek cevap</span>
              <span className="block text-[17px]" lang={language.id}>{turn.answer}</span>
              <button type="button" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[var(--main)]" onClick={() => playLine(at * 2 + 1)} data-testid="button-chat-sample-again">
                <span aria-hidden="true">▶</span>Örneği bir daha dinle
              </button>
            </div>
          )}
        </div>

        {!sample && (
          <div className="mt-3 rounded-[12px] border-[1.5px] border-[#e9c46a] bg-[#fff8e6] px-3 py-2.5" data-testid="chat-hint">
            <p className="text-[15px]"><b>Ne diyebilirsin?</b> {turn.hint}</p>
            <p className="mt-1.5 flex flex-wrap gap-1.5" lang={language.id}>
              {turn.phrases.map((p) => <span key={p} className="rounded-full border-[1.5px] border-[var(--line)] bg-[var(--card)] px-2.5 py-0.5 text-sm font-bold text-[var(--main)]">{p}</span>)}
            </p>
          </div>
        )}
        {player.failed && <p className="mt-2 text-[15px] text-[#9a3412]" data-testid="chat-audio-failed">Ses açılamadı. İnternet bağlantını kontrol edip bir daha dene.</p>}

        {sample ? (
          <>
            <p className="mt-3 text-sm text-[var(--muted)]">Senin cevabın farklı olabilir; önemli olan soruya uygun cevap vermek.</p>
            <Button kind="cta" className="mt-3 w-full" testId="button-chat-next" onClick={goNext}>{at + 1 < chat.turns.length ? 'Sonraki soru' : 'Sohbeti bitir'}</Button>
          </>
        ) : answered ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Button kind="cta" testId="button-chat-sample" onClick={() => { mine.stop(); setSample(true); playLine(at * 2 + 1); }}>Örnek cevabı dinle</Button>
            <Button testId="button-chat-again" onClick={() => { mine.stop(); recorder.clear(); setSaidAloud(false); }}>Tekrar dene</Button>
          </div>
        ) : (
          <>
            {recorder.status === 'recording' ? (
              <button type="button" className="mt-4 flex min-h-[60px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#8f1d16] text-lg font-bold text-white" onClick={recorder.stop} data-testid="button-chat-stop">
                <span aria-hidden="true">■</span>Durdur · {seconds(recorder.elapsed)} / {seconds(maxSeconds)}
              </button>
            ) : !noMic && (
              <button type="button" className="mt-4 flex min-h-[60px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#b3261e] text-lg font-bold text-white hover:bg-[#8f1d16] disabled:opacity-60"
                disabled={recorder.status === 'asking'} onClick={() => { player.stop(); void recorder.start(); }} data-testid="button-chat-record">
                <span aria-hidden="true">🎙</span>Cevabımı kaydet
              </button>
            )}
            {noMic && (
              <p className="mt-3 text-[15px]" data-testid="chat-no-mic">Mikrofon açılamadı. Sorun değil: cevabını sesli söyle, sonra devam et.</p>
            )}
            <p className="mt-2 text-center text-sm text-[var(--muted)]">
              {noMic ? null : `En çok ${maxSeconds} saniye · `}
              <button type="button" className="min-h-11 font-bold text-[var(--main)] underline" onClick={() => setSaidAloud(true)} data-testid="button-chat-said">
                {noMic ? 'Sesli söyledim, devam' : 'Mikrofonsuz: sesli söyledim, devam'}
              </button>
            </p>
          </>
        )}
      </Card>
      <Bubble pose={sample ? 'cheer' : answered ? 'think' : 'point'}>{message}</Bubble>
      <p className="mt-3 text-sm text-[var(--muted)]">Sesin cihazından çıkmaz ve kaydedilmez. Süre yok, puan yok.</p>
    </section>
  );
}
