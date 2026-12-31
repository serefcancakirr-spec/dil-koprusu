// Stage D4a: "Kelime destem". The deck page (real counts only: words in the deck, reviews used today out of 20,
// cards due today, this week's days) and the review: front = word + its story sentence and source,
// "Anlamını göster", then "Tekrar göster" (back later today) or "Biliyorum" (back after 1, 3, 7, 14, 30 days).
import { WordAudioButton } from '../audio/word-audio-button';
import { Fragment, useState } from 'react';
import { Button, Card } from '../components/ui';
import { Menti } from '../components/menti';
import type { Language } from '../languages';
import { GLOSS_MARK, glossNote, headword } from '../reading/reading-types';
import { cardInfo, type CardInfo } from '../reading/stories';
import { DAILY_LIMIT, INTERVALS, type WordsProgress } from '../words/words-model';
import { plusDays, type Week } from '../words/week';
import { turkishDate } from '../profile/profile-model';
import { BackLink } from './grammar-pages';
import { WeekCard } from './week-card';

/** "2026-12-15" → "15 Aralık" (or "bugün" / "yarın"). */
export function dueText(due: string, today: string): string {
  if (due <= today) return 'bugün';
  if (due === plusDays(today, 1)) return 'yarın';
  return turkishDate(due).replace(/ \d{4}$/, '');
}

/** The deck cards of one language that still match a story word. */
export function deckOf(progress: WordsProgress, language: Language): CardInfo[] {
  return Object.keys(progress.cards)
    .filter((id) => id.startsWith(`${language.id}-`))
    .map(cardInfo)
    .filter((c): c is CardInfo => Boolean(c))
    .sort((a, b) => progress.cards[a.id].added.localeCompare(progress.cards[b.id].added) || a.id.localeCompare(b.id));
}

function Sentence({ text, language }: { text: string; language: Language }) {
  const parts = text.split(GLOSS_MARK);
  return (
    <span lang={language.id}>
      {parts.map((p, i) => (i % 2 ? <strong key={i} className="text-[var(--main)]">{p}</strong> : <Fragment key={i}>{p}</Fragment>))}
    </span>
  );
}

/** Only the key of this card is bold in its sentence. */
function cardSentence(card: CardInfo): string {
  return card.sentence.replace(GLOSS_MARK, (m, k: string) => (k === card.key ? m : k));
}

export function WordsPage({ language, progress, today, due, week, unreadable, onReview, onReading, onBack }: {
  language: Language;
  progress: WordsProgress;
  today: string;
  /** Card ids due today. */
  due: string[];
  week: Week;
  unreadable: boolean;
  onReview: () => void;
  onReading: () => void;
  onBack: () => void;
}) {
  const deck = deckOf(progress, language);
  const used = progress.reviews.date === today ? progress.reviews.count : 0;
  const left = DAILY_LIMIT - used;
  const nextDate = deck.map((c) => progress.cards[c.id].due).filter((d) => d > today).sort()[0];
  return (
    <section data-testid="words-page">
      <BackLink onClick={onBack} testId="button-words-back">{language.name} sayfası</BackLink>
      <h1 className="mt-1 text-2xl font-bold">Kelime destem</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]">
        Hikâyelerden ve dinlemelerden eklediğin kelimeler. “Biliyorum” dediğin kelime {INTERVALS.slice(0, -1).join(', ')} ve {INTERVALS[INTERVALS.length - 1]} gün sonra yeniden sorulur. Günde en fazla {DAILY_LIMIT} tekrar.
      </p>
      {unreadable && (
        <Card className="mt-3 border-[#b3261e]" testId="words-unreadable-note">
          <p className="text-[15px] leading-relaxed">Bu cihazda açamadığımız eski bir kelime destesi kaydı var. Ona dokunmadık ama bu ziyarette eklediğin kelimeler ve tekrarlar kaydedilmeyecek.</p>
        </Card>
      )}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <Card className="p-3 text-center" testId="deck-count"><p className="text-2xl font-bold">{deck.length}</p><p className="text-sm text-[var(--muted)]">kelime destede</p></Card>
        <Card className="p-3 text-center" testId="reviews-today"><p className="text-2xl font-bold">{used} / {DAILY_LIMIT}</p><p className="text-sm text-[var(--muted)]">bugünkü tekrar</p></Card>
        <Card className="p-3 text-center" testId="due-count"><p className="text-2xl font-bold">{due.length}</p><p className="text-sm text-[var(--muted)]">bugün sırası gelen</p></Card>
      </div>

      <div className="mt-4">
        {!deck.length ? (
          <Card testId="deck-empty">
            <Menti pose="point" size={72} message="Destende henüz kelime yok. Hikâyede altı çizili bir kelimeye dokun ve “Desteme ekle”yi seç." />
            <Button kind="cta" className="mt-3 w-full" testId="button-go-reading" onClick={onReading}>Okumaya git</Button>
          </Card>
        ) : left <= 0 ? (
          <Card testId="deck-limit">
            <Menti pose="calm" size={72} message={`${DAILY_LIMIT} kelimenin hepsini tekrar ettin, bugünlük yeter. Yarın görüşürüz!`} />
          </Card>
        ) : !due.length ? (
          <Card testId="deck-done">
            <Menti pose="clap" size={72} message={`Bugün sırası gelen kelime kalmadı.${nextDate ? ` Sıradaki tekrar: ${dueText(nextDate, today)}.` : ''}`} />
          </Card>
        ) : (
          <Button kind="cta" className="w-full" testId="button-start-review" onClick={onReview}>
            Tekrara başla ({Math.min(due.length, left)} kelime)
          </Button>
        )}
      </div>

      <div className="mt-4"><WeekCard week={week} /></div>

      {deck.length > 0 && (
        <>
          <h2 className="mt-6 text-lg font-bold">Destendeki kelimeler</h2>
          <ul className="mt-2 grid gap-2" data-testid="deck-list">
            {deck.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--line)] bg-[var(--card)] px-3 py-2" data-testid={`deck-word-${c.id}`}>
                <span className="min-w-0">
                  <span className="font-bold" lang={language.id}>{headword(c.key, c.gloss)}</span>
                  <span className="text-[var(--muted)]"> · {c.gloss.tr}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="text-sm text-[var(--muted)]">{dueText(progress.cards[c.id].due, today)}</span>
                  <WordAudioButton language={language.id} word={headword(c.key, c.gloss)} testId={`button-deck-audio-${c.id}`} />
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function ReviewPage({ language, progress, today, start, onAnswer, onDone }: {
  language: Language;
  progress: WordsProgress;
  today: string;
  /** Due card ids when the review started. */
  start: string[];
  onAnswer: (id: string, known: boolean) => void;
  onDone: () => void;
}) {
  const [queue, setQueue] = useState<string[]>(start);
  const [shown, setShown] = useState(false);
  const used = progress.reviews.date === today ? progress.reviews.count : 0;
  const card = queue.length && used < DAILY_LIMIT ? cardInfo(queue[0]) : undefined;

  const answer = (known: boolean) => {
    if (!card) return;
    onAnswer(card.id, known);
    setQueue(known ? queue.slice(1) : [...queue.slice(1), card.id]);
    setShown(false);
  };

  if (!card) {
    const limit = used >= DAILY_LIMIT;
    return (
      <section data-testid="review-finished">
        <BackLink onClick={onDone} testId="button-review-top-back">Desteme dön</BackLink>
        <Card>
          <Menti
            pose={limit ? 'calm' : 'cheer'}
            size={88}
            testId="review-menti"
            message={limit ? `${DAILY_LIMIT} kelimenin hepsini tekrar ettin, bugünlük yeter. Yarın görüşürüz!` : 'Bugünkü tekrarlar bitti. Kelimeler zamanı gelince yine karşına çıkacak.'}
          />
        </Card>
        <Button kind="cta" className="mt-4 w-full" testId="button-review-done" onClick={onDone}>Desteme dön</Button>
      </section>
    );
  }
  const note = glossNote(card.key, card.gloss);
  return (
    <section data-testid="review-page">
      <BackLink onClick={onDone} testId="button-quit-review">Desteme dön</BackLink>
      <p className="text-sm font-semibold text-[var(--muted)]" data-testid="review-counter">Bugün: {used} / {DAILY_LIMIT} tekrar</p>
      <Card className="mt-3 text-center sm:p-6" testId="review-card">
        <div className="flex items-center justify-center gap-2">
          <p className="text-3xl font-bold text-[var(--main)]" lang={language.id} data-testid="review-word">{headword(card.key, card.gloss)}</p>
          <WordAudioButton language={language.id} word={headword(card.key, card.gloss)} testId="button-review-audio" big />
        </div>
        <p className="mx-auto mt-3 max-w-xl border-l-4 border-[var(--cta)] pl-3 text-left text-[18px] leading-relaxed" data-testid="review-sentence"><Sentence text={cardSentence(card)} language={language} /></p>
        <p className="mt-2 text-sm text-[var(--muted)]" data-testid="review-source"><span lang={language.id}>{card.source.slice(0, card.source.lastIndexOf(' · '))}</span>{card.source.slice(card.source.lastIndexOf(' · '))}</p>
        {shown && (
          <div className="mt-4 border-t border-[var(--line)] pt-4" data-testid="review-meaning">
            <p className="text-xl font-bold">{card.gloss.tr}</p>
            <p className="text-sm font-semibold text-[var(--muted)]">{card.gloss.pos}{note ? ` · ${note}` : ''}</p>
          </div>
        )}
      </Card>
      {shown ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button testId="button-again" onClick={() => answer(false)}>Tekrar göster</Button>
          <Button kind="main" testId="button-know" onClick={() => answer(true)}>Biliyorum</Button>
        </div>
      ) : (
        <Button kind="cta" className="mt-4 w-full" testId="button-show-meaning" onClick={() => setShown(true)}>Anlamını göster</Button>
      )}
      <p className="mt-3 text-center text-sm text-[var(--muted)]">“Tekrar göster” dersen kelime bugün yine gelir. “Biliyorum” dersen birkaç gün sonra gelir.</p>
    </section>
  );
}
