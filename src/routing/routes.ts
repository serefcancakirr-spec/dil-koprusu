// Stage D7a: every screen has its own address after "#" (for example #/dinle/en-b1-listen-2), so the phone's back button
// goes to the previous screen and a refresh opens the same screen. Nothing is saved: the address is only in the browser's
// history. Screens that are the end of something (a result, a "finished" screen) and half-done practice go back to a
// sensible place on refresh, so nothing is saved twice. Pure, tested in tests/model.
import { LEVELS, type Level } from '../languages.ts';
import { exists, levelOf, topicHasMore } from '../content/content-model.ts';
import type { MatchMode, MatchSource } from '../games/match-model.ts';

export type View =
  | { name: 'choose' }
  | { name: 'language' }
  | { name: 'not-found' }
  | { name: 'about' }
  | { name: 'install' }
  | { name: 'test' }
  | { name: 'result'; level: Level; counts: (number | null)[] }
  | { name: 'pick' }
  | { name: 'roadmap' }
  | { name: 'grammar'; level?: Level }
  | { name: 'topic'; id: string }
  | { name: 'practice'; id: string; run: number; part?: 2 }
  | { name: 'grammar-result'; id: string; correct: number; part?: 2 }
  | { name: 'reading'; level?: Level }
  | { name: 'chapter'; chapterId: string }
  | { name: 'chapter-done'; chapterId: string; correct: number }
  | { name: 'words' }
  | { name: 'listening'; level?: Level }
  | { name: 'track'; trackId: string }
  | { name: 'track-done'; trackId: string; correct: number }
  | { name: 'speaking'; level?: Level }
  | { name: 'shadow'; shadowId: string }
  | { name: 'task'; taskId: string }
  | { name: 'speaking-done'; kind: 'shadow' | 'tasks'; doneId: string }
  /** Stage H4: writing tasks (what the learner writes is never saved; a refresh starts the task again). */
  | { name: 'writing'; level?: Level }
  | { name: 'write'; writeId: string }
  | { name: 'writing-done'; doneId: string }
  | { name: 'review'; start: string[] }
  | { name: 'games' }
  /** Stage F1a: a word-matching round (a new round on every visit or refresh; nothing is saved). */
  | { name: 'match'; mode: MatchMode; source: MatchSource; run: number }
  /** Stage F1b: a "Cümle kur" round (new on every visit or refresh; nothing is saved). */
  | { name: 'sentences'; level: Level; run: number }
  /** Stage F2: a "Dinle ve yaz" round (new on every visit or refresh; nothing is saved). */
  | { name: 'dictation'; level: Level; run: number }
  /** Stage F3a: a "Sıra sende" chat (starts again on a refresh; nothing is saved). */
  | { name: 'chat'; chatId: string };

const withLevel = (path: string, level?: Level) => (level ? `${path}/${level}` : path);

/** The address of a screen ("#/…"). */
export function hashOf(view: View): string {
  switch (view.name) {
    case 'choose': return '#/diller';
    case 'language': return '#/';
    case 'not-found': return '#/bulunamadi';
    case 'about': return '#/hakkinda';
    case 'install': return '#/kurulum';
    case 'test': return '#/seviye-testi';
    case 'result': return '#/seviye-sonucu';
    case 'pick': return '#/seviye-sec';
    case 'roadmap': return '#/yol-haritasi';
    case 'grammar': return withLevel('#/dil-bilgisi', view.level);
    case 'topic': return `#/konu/${view.id}`;
    case 'practice': return `#/alistirma/${view.id}${view.part === 2 ? '/2' : ''}`;
    case 'grammar-result': return `#/alistirma-sonucu/${view.id}`;
    case 'reading': return withLevel('#/okuma', view.level);
    case 'chapter': return `#/bolum/${view.chapterId}`;
    case 'chapter-done': return `#/bolum-bitti/${view.chapterId}`;
    case 'words': return '#/kelimeler';
    case 'review': return '#/tekrar';
    case 'games': return '#/oyunlar';
    case 'sentences': return `#/cumle-kur/${view.level}`;
    case 'dictation': return `#/dinle-yaz/${view.level}`;
    case 'chat': return `#/sohbet/${view.chatId}`;
    case 'match': return `#/${view.mode === 'memory' ? 'hafiza' : 'eslestir'}/${view.source === 'deck' ? 'deste' : view.source}`;
    case 'listening': return withLevel('#/dinleme', view.level);
    case 'track': return `#/dinle/${view.trackId}`;
    case 'track-done': return `#/dinleme-bitti/${view.trackId}`;
    case 'speaking': return withLevel('#/konusma', view.level);
    case 'shadow': return `#/golge/${view.shadowId}`;
    case 'task': return `#/gorev/${view.taskId}`;
    case 'speaking-done': return `#/konusma-bitti/${view.kind === 'shadow' ? 'golge' : 'gorev'}/${view.doneId}`;
    case 'writing': return withLevel('#/yazma', view.level);
    case 'write': return `#/yaz/${view.writeId}`;
    case 'writing-done': return `#/yazma-bitti/${view.doneId}`;
  }
}

const isLevel = (v: string | undefined): v is Level => (LEVELS as readonly string[]).includes(v ?? '');

/** The screen for an address. Empty → the language page. Unknown addresses or ids → "not found". `now` makes a fresh practice run. */
export function viewOf(hash: string, now = 0): View {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const [head, a, b] = parts;
  const list = (name: 'grammar' | 'reading' | 'listening' | 'speaking' | 'writing'): View =>
    parts.length === 1 ? { name } : parts.length === 2 && isLevel(a) ? { name, level: a } : { name: 'not-found' };
  const one = parts.length === 2;
  switch (head) {
    case undefined: return { name: 'language' };
    case 'kurulum': return parts.length === 1 ? { name: 'install' } : { name: 'not-found' };
    case 'hakkinda': return parts.length === 1 ? { name: 'about' } : { name: 'not-found' };
    case 'diller': return parts.length === 1 ? { name: 'choose' } : { name: 'not-found' };
    case 'seviye-testi': return parts.length === 1 ? { name: 'test' } : { name: 'not-found' };
    case 'seviye-sonucu': return parts.length === 1 ? { name: 'language' } : { name: 'not-found' }; // a result is shown once
    case 'seviye-sec': return parts.length === 1 ? { name: 'pick' } : { name: 'not-found' };
    case 'yol-haritasi': return parts.length === 1 ? { name: 'roadmap' } : { name: 'not-found' };
    case 'kelimeler':
    case 'tekrar': return parts.length === 1 ? { name: 'words' } : { name: 'not-found' }; // a review starts from the deck
    case 'oyunlar': return parts.length === 1 ? { name: 'games' } : { name: 'not-found' };
    case 'sohbet': return one && exists('chats', a) ? { name: 'chat', chatId: a } : { name: 'not-found' };
    case 'dinle-yaz': return one && isLevel(a) ? { name: 'dictation', level: a, run: now } : { name: 'not-found' };
    case 'cumle-kur': return one && isLevel(a) ? { name: 'sentences', level: a, run: now } : { name: 'not-found' };
    case 'eslestir':
    case 'hafiza': {
      const source: MatchSource | undefined = a === 'deste' ? 'deck' : isLevel(a) ? a : undefined;
      return one && source ? { name: 'match', mode: head === 'hafiza' ? 'memory' : 'columns', source, run: now } : { name: 'not-found' };
    }
    case 'dil-bilgisi': return list('grammar');
    case 'okuma': return list('reading');
    case 'dinleme': return list('listening');
    case 'konusma': return list('speaking');
    case 'yazma': return list('writing');
    case 'yaz': return one && exists('writing', a) ? { name: 'write', writeId: a } : { name: 'not-found' };
    case 'yazma-bitti': {
      const level = one ? levelOf('writing', a) : undefined;
      return level ? { name: 'writing', level } : { name: 'not-found' };
    }
    case 'konu': return one && exists('topics', a) ? { name: 'topic', id: a } : { name: 'not-found' };
    case 'alistirma': {
      const topic = parts.length <= 3 && exists('topics', a);
      if (topic && one) return { name: 'practice', id: a, run: now };
      if (topic && parts.length === 3 && b === '2' && topicHasMore(a)) return { name: 'practice', id: a, run: now, part: 2 };
      return { name: 'not-found' };
    }
    case 'alistirma-sonucu': return one && exists('topics', a) ? { name: 'topic', id: a } : { name: 'not-found' };
    case 'bolum': return one && exists('chapters', a) ? { name: 'chapter', chapterId: a } : { name: 'not-found' };
    case 'bolum-bitti': {
      const level = one ? levelOf('chapters', a) : undefined;
      return level ? { name: 'reading', level } : { name: 'not-found' };
    }
    case 'dinle': return one && exists('tracks', a) ? { name: 'track', trackId: a } : { name: 'not-found' };
    case 'dinleme-bitti': {
      const level = one ? levelOf('tracks', a) : undefined;
      return level ? { name: 'listening', level } : { name: 'not-found' };
    }
    case 'golge': return one && exists('tracks', a) ? { name: 'shadow', shadowId: a } : { name: 'not-found' };
    case 'gorev': return one && exists('tasks', a) ? { name: 'task', taskId: a } : { name: 'not-found' };
    case 'konusma-bitti': {
      const level = parts.length === 3 ? (a === 'golge' ? levelOf('tracks', b) : a === 'gorev' ? levelOf('tasks', b) : undefined) : undefined;
      return level ? { name: 'speaking', level } : { name: 'not-found' };
    }
    default: return { name: 'not-found' };
  }
}

/** Screens that replace the one before in the history (so "back" from a result skips the finished practice). */
export function replacesPrevious(view: View): boolean {
  return ['result', 'grammar-result', 'chapter-done', 'track-done', 'speaking-done', 'writing-done'].includes(view.name);
}
