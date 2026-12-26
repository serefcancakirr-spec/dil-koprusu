// Stage E7c: the Turkish "Ne zaman?" text of every A1–B1 grammar topic is rewritten in the plain "sınıftaki öğretmen" style
// (E7b did B2–C1). The teacher approved the "to be", Past Simple and B1 Present Perfect samples as written. Tables,
// warnings, examples and exercises stay the same.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GRAMMAR } from '../../src/grammar/grammar.ts';

const all = GRAMMAR.en;

test('the approved samples are in the app as approved', () => {
  const by = (id: string) => all.find((t) => t.id === id)!.when;
  assert.equal(by('en-a1-be'), 'Birinin kim olduğunu, nerede olduğunu, kaç yaşında olduğunu ya da nasıl hissettiğini söylerken kullanırız. Türkçedeki “-(y)im, -sin, -dir” eklerine benzer.');
  assert.equal(by('en-a2-past-simple'), 'Geçmişte olup bitmiş ve ne zaman olduğu belli olan şeyleri anlatırken kullanırız (yesterday, last week, in 2020, two days ago). Türkçedeki “-di”li geçmiş gibi.');
  assert.match(by('en-b1-present-perfect'), /beklediğin bir şeyin olup olmadığı \(already \/ yet\) için kullanırız\. A2’de deneyimleri görmüştük; şimdi işin bugünle bağlantısına bakıyoruz\.$/);
});

test('every English topic (A1–C1) now uses the plain wording: no textbook phrases', () => {
  assert.equal(all.length, 50);
  for (const t of all) {
    assert.doesNotMatch(t.when, /karşılığıdır|eylemler için|vurguladığımız|kısıtlayıcı bir ifade|karıştırılmamalıdır|öğrenilir\.|bakılır\./, `${t.id}: ${t.when}`);
    assert.ok(!t.when.includes("'"), `${t.id} straight apostrophe`);
    assert.equal((t.when.match(/\*\*/g) ?? []).length % 2, 0, `${t.id} bold pairs`);
  }
});

test('A1–B1 keep their keywords: the English words in brackets and bold are the same as before E7c', () => {
  const keep: Record<string, string[]> = {
    'en-a1-present-continuous': ['now, at the moment, Look!, Listen!'],
    'en-a1-plurals': ['**two books**'],
    'en-a1-possessives': ['**’s**', '**Ali’s bag**'],
    'en-a2-past-simple': ['yesterday, last week, in 2020, two days ago'],
    'en-a2-quantifiers': ['apple → apples', 'water, money, bread'],
    'en-b1-present-perfect': ['for / since', 'just', 'already / yet'],
    'en-b1-second-conditional': ['**If I were you…**'],
    'en-b1-obligation': ['must, have to', 'don’t have to', 'mustn’t', 'should'],
  };
  for (const [id, words] of Object.entries(keep)) {
    const when = all.find((t) => t.id === id)!.when;
    for (const w of words) assert.ok(when.includes(w), `${id}: ${w}`);
  }
});
