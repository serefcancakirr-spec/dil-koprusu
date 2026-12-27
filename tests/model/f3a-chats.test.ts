// Stage F3a: "Sıra sende" chats A1–B1 (1A game + Konuşma link, 2A 4 chats a level, 3A question hidden until
// "Yazılı göster", 4A A1–B1 first). Approved samples word for word; one recording per chat (slow and natural) with one
// timing per sentence; the learner's voice is never stored; no new storage key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CHATS, chatById, chatLevels, chatLines, chatSentences, chatsOf, lineRange } from '../../src/speaking/chats.ts';
import { CHAT_TURNS, answerSeconds } from '../../src/speaking/chat-types.ts';
import { TIMINGS } from '../../src/speaking/chat-timings.ts';
import { audioPath } from '../../src/listening/listening-types.ts';
import { hashOf, viewOf } from '../../src/routing/routes.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';

const pub = (p: string) => new URL(`../../public/${p}`, import.meta.url);

test('4 chats at every level A1–C1 (20; F3b added B2–C1), 5 turns each, ids in order, Turkish hints and checks, 2–3 phrases', () => {
  assert.deepEqual(chatLevels('en'), ['A1', 'A2', 'B1', 'B2', 'C1']);
  assert.equal(CHATS.en.length, 20);
  for (const level of ['A1', 'A2', 'B1', 'B2', 'C1'] as const) {
    const chats = chatsOf('en', level);
    assert.equal(chats.length, 4, level);
    chats.forEach((c, i) => {
      assert.equal(c.id, `en-${level.toLowerCase()}-chat-${i + 1}`);
      assert.equal(c.turns.length, CHAT_TURNS);
      assert.notEqual(c.voices.asker, c.voices.answer, `${c.id}: two voices`);
      for (const t of c.turns) {
        assert.ok(t.phrases.length >= 2 && t.phrases.length <= 3, `${c.id}: ${t.q}`);
        assert.match(t.hint, /[çğıöşüÇĞİÖŞÜ]|[a-z]/);
        assert.ok(t.check.endsWith('?'), `${c.id}: ${t.check}`);
        assert.ok(t.answer.split(/\s+/).length <= (answerSeconds(level) === 15 ? 25 : 35), `${c.id}: short answer`);
      }
    });
  }
  assert.equal(new Set(CHATS.en.map((c) => c.title)).size, CHATS.en.length, 'titles differ');
  assert.equal(CHATS.de.length, 0, 'German only after a German teacher’s check');
});

test('the approved samples are kept word for word', () => {
  const a1 = chatById('en-a1-chat-1')!;
  assert.equal(a1.title, 'Yeni sınıf arkadaşı');
  assert.deepEqual(a1.turns.map((t) => [t.q, t.answer]), [
    ['Hi! I’m Lily. I’m new here. What’s your name?', 'Hi, Lily. My name’s Deniz. Nice to meet you.'],
    ['Nice to meet you too. How old are you?', 'I’m fourteen. And you?'],
    ['Where are you from?', 'I’m from Bursa, but I live in İzmir now.'],
    ['What’s your favourite subject?', 'My favourite subject is science. It’s really interesting.'],
    ['Do you want to have lunch with me today?', 'Yes, sure! Let’s go to the canteen together.'],
  ]);
  assert.equal(a1.turns[0].hint, 'Adını söyle, “tanıştığıma memnun oldum” de.');
  assert.equal(a1.turns[0].check, 'Sen de adını ve “Nice to meet you” dedin mi?');
  const b1 = chatById('en-b1-chat-1')!;
  assert.equal(b1.title, 'Hafta sonu planı');
  assert.deepEqual(b1.turns.map((t) => [t.q, t.answer]), [
    ['Hey! Have you got any plans for the weekend?', 'Not really. I might go to the cinema on Saturday, but I haven’t decided yet.'],
    ['What kind of films do you usually watch?', 'I like comedies the most, but I sometimes watch science fiction too.'],
    ['Have you ever been to the new climbing centre near the park?', 'No, I haven’t, but my cousin says it’s great. Have you?'],
    ['Once. Would you like to try it with me on Sunday?', 'That sounds fun! What time shall we meet?'],
    ['How about ten o’clock at the bus stop?', 'Perfect. I’ll see you there. Don’t be late!'],
  ]);
});

test('F3b: the approved B2 and C1 samples are kept word for word', () => {
  const b2 = chatById('en-b2-chat-1')!;
  assert.equal(b2.title, 'Okul gazetesi röportajı');
  assert.deepEqual(b2.turns.map((t) => [t.q, t.answer]), [
    ['Hi! I’m writing an article for the school newspaper about mobile phones. Do you think phones should be banned during school hours?', 'Not completely. In my opinion, they should be switched off in lessons, but we need them during breaks.'],
    ['Interesting. What do you think is the biggest problem with phones at school?', 'The biggest problem is that people check social media all the time, so they don’t really talk to each other.'],
    ['Some teachers say phones can actually be useful in lessons. Do you agree?', 'That’s partly true. On the one hand, we can look things up quickly. On the other hand, it’s easy to get distracted.'],
    ['If you were the head teacher, what rule would you make?', 'If I were the head teacher, I’d ask students to leave their phones in a box during lessons and give them back at break time.'],
    ['That sounds fair. Can I quote you in the article?', 'Sure, go ahead, as long as you spell my name correctly!'],
  ]);
  const c1 = chatById('en-c1-chat-1')!;
  assert.equal(c1.title, 'Yaz okulu mülakatı');
  assert.deepEqual(c1.turns.map((t) => [t.q, t.answer]), [
    ['Thank you for coming in. To start with, could you tell us why you’ve applied for this summer programme?', 'What really drew me to the programme was the environmental project. I’ve been interested in climate science for a while, and I see it as a chance to work with real data.'],
    ['Can you tell us about a time when you had to work with someone you disagreed with?', 'Last year, a classmate and I didn’t see eye to eye on our science project. We listened to each other’s ideas, and in the end, we managed to combine them.'],
    ['What would you say is your greatest weakness?', 'I’d have to say I tend to take on too much at once. I’ve been working on it by planning my week more carefully.'],
    ['The programme is very demanding. How would you cope if you started falling behind?', 'If that happened, the first thing I’d do is talk to my mentor. I wouldn’t hesitate to ask for help before the problem got bigger.'],
    ['Finally, is there anything you’d like to ask us?', 'Yes, I was wondering how the projects are chosen. Do students have any say in the topic?'],
  ]);
  assert.deepEqual(chatsOf('en', 'B2').map((c) => c.title), ['Okul gazetesi röportajı', 'Takım projesinde anlaşmazlık', 'Bir filmi eleştir', 'Yarı zamanlı iş görüşmesi']);
  assert.deepEqual(chatsOf('en', 'C1').map((c) => c.title), ['Yaz okulu mülakatı', 'Münazara: yapay zekâ ve ödev', 'Gönüllü proje sunumu', 'Gelecek planları']);
});

test('every chat has both recordings and one timing per sentence; a line range covers just that line', () => {
  for (const c of CHATS.en) {
    for (const speed of ['slow', 'natural'] as const) {
      assert.ok(existsSync(pub(audioPath(c.id, speed))), `${c.id}-${speed}.mp3`);
      assert.equal(TIMINGS[c.id]?.[speed]?.length, chatSentences(c).length, `${c.id} ${speed} timings`);
    }
    assert.equal(chatLines(c).length, 10);
    const all = chatSentences(c);
    for (let line = 0; line < 10; line += 1) {
      const [a, b] = lineRange(c, line);
      assert.ok(a >= 0 && b >= a);
      for (let i = a; i <= b; i += 1) assert.equal(all[i].line, line);
      assert.ok(a === 0 || all[a - 1].line === line - 1);
      assert.equal(all[a].speaker, line % 2 ? 'answer' : 'asker');
    }
  }
});

test('address #/sohbet/<chat id>; unknown chat → not found; no new storage key; the voice is never stored', () => {
  assert.equal(hashOf({ name: 'chat', chatId: 'en-a2-chat-3' }), '#/sohbet/en-a2-chat-3');
  assert.deepEqual(viewOf('#/sohbet/en-a2-chat-3'), { name: 'chat', chatId: 'en-a2-chat-3' });
  assert.equal(viewOf('#/sohbet/en-c1-chat-9').name, 'not-found');
  assert.equal(answerSeconds('B1'), 15);
  assert.equal(answerSeconds('B2'), 25);
  assert.equal(answerSeconds('C1'), 25);
  assert.ok(!APP_STORAGE_KEYS.some((k) => /chat|sohbet/.test(k)));
  const page = readFileSync(new URL('../../src/pages/chat-game.tsx', import.meta.url), 'utf8');
  for (const bad of ['localStorage', 'indexedDB', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'SpeechRecognition']) assert.ok(!page.includes(bad), bad);
});
