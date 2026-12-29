// Stage G3: the Google Play store listing in store/tr-TR (teacher chose the name "Dil Köprüsü: İngilizce Öğren" and
// 6 phone screenshots). Checks Play's limits, image sizes and that every number in the description is true today.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GRAMMAR } from '../../src/grammar/grammar.ts';
import { STORIES } from '../../src/reading/stories.ts';
import { LISTENING } from '../../src/listening/listening.ts';
import { SPEAKING } from '../../src/speaking/speaking.ts';
import { CHATS } from '../../src/speaking/chats.ts';
import { PLACEMENT } from '../../src/placement/placement.ts';

const at = (p: string) => new URL(`../../store/tr-TR/${p}`, import.meta.url);
const text = (p: string) => readFileSync(at(p), 'utf8').trim();
const size = (p: string) => { const b = readFileSync(at(p)); assert.equal(b.toString('latin1', 1, 4), 'PNG', p); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('texts: approved name, Play limits, no claims that may change or Play forbids', () => {
  const name = text('uygulama-adi.txt');
  const short = text('kisa-aciklama.txt');
  const full = text('uzun-aciklama.txt');
  assert.equal(name, 'Dil Köprüsü: İngilizce Öğren');
  assert.ok([...name].length <= 30 && [...short].length <= 80 && [...full].length <= 4000);
  for (const t of [name, short, full]) {
    for (const bad of [/reklams[ıi]z/i, /reklam yok/i, /en iyi/i, /#1\b/, /1 numara/i, /MEB onayl/i, /bedava/i]) assert.ok(!bad.test(t), `${bad}`);
  }
  assert.ok(!/ücretsiz/i.test(name), 'no price words in the name');
});

test('every number in the full description matches the app', () => {
  const full = text('uzun-aciklama.txt');
  const facts: [RegExp, number][] = [
    [/(\d+) konu, Türkçe anlatım/, GRAMMAR.en.length],
    [/(\d+) hikâye, bölüm bölüm/, STORIES.en.length],
    [/(\d+) dinleme metni/, LISTENING.en.length],
    [/dinleme metni ve (\d+) soru/, LISTENING.en.reduce((n, t) => n + t.questions.length, 0)],
    [/(\d+) konuşma görevi/, SPEAKING.en.length],
    [/(\d+) sohbette/, CHATS.en.length],
    [/(\d+) soruluk seviye testi/, PLACEMENT.en.length],
  ];
  for (const [re, real] of facts) {
    const m = full.match(re);
    assert.ok(m, `${re}`);
    assert.equal(Number(m![1]), real, `${re}`);
  }
});

test('images: icon 512×512, feature graphic 1024×500, six 1080×1920 phone screenshots', () => {
  assert.deepEqual(size('simge-512.png'), [512, 512]);
  assert.deepEqual(size('one-cikan-gorsel.png'), [1024, 500]);
  for (let i = 1; i <= 6; i += 1) assert.deepEqual(size(`ekran-${i}.png`), [1080, 1920]);
  for (const f of ['simge-512.png', 'one-cikan-gorsel.png']) assert.ok(readFileSync(at(f)).length < 1024 * 1024, f);
});
