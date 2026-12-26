// Writes docs/dinleme-metinleri.md: every listening track with its text, speakers, glossed words and questions,
// for the teacher's check. Usage: node scripts/listening-list.ts
import { writeFileSync } from 'node:fs';
import { EN_A1_LISTENING } from '../src/listening/en-a1-listening.ts';
import { EN_A2_LISTENING } from '../src/listening/en-a2-listening.ts';
import { EN_B1_LISTENING } from '../src/listening/en-b1-listening.ts';
import { EN_B2_LISTENING } from '../src/listening/en-b2-listening.ts';
import { EN_C1_LISTENING } from '../src/listening/en-c1-listening.ts';
import { EN_A1_LISTENING_MORE } from '../src/listening/en-a1-listening-more.ts';
import { EN_A2_LISTENING_MORE } from '../src/listening/en-a2-listening-more.ts';
import { EN_B1_LISTENING_MORE } from '../src/listening/en-b1-listening-more.ts';
import { EN_B2_LISTENING_MORE } from '../src/listening/en-b2-listening-more.ts';
import { EN_C1_LISTENING_MORE } from '../src/listening/en-c1-listening-more.ts';
import { MORE_QUESTIONS, SPEEDS } from '../src/listening/listening.ts';
import { TIMINGS } from '../src/listening/timings.ts';
import { headword, plain } from '../src/reading/reading-types.ts';

const lines = ['# İngilizce dinleme metinleri (A1–C1) – kontrol listesi', '',
  'Dil Köprüsü, D5a (A1–A2), D5b (B1–B2), D5c (C1) E3a (A1–B1) ve E3b (B2–C1) ile her seviyeye 4’er dinleme daha. Uygulama için yazılmış özgün metinler: seviye başına 10 dinleme, her birinde 3 soru. E8a (A1–B1) ve E8b (B2–C1): her dinlemeye 3’er yeni soru, “(yeni)” işaretli. Kayıtlar Kokoro ile bir kez yapıldı (Yavaş ve Doğal).',
  'Doğru cevap burada hep ilk sırada (kalın); uygulamada yeri karışık.', ''];
const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
for (const t of [...EN_A1_LISTENING, ...EN_A1_LISTENING_MORE, ...EN_A2_LISTENING, ...EN_A2_LISTENING_MORE, ...EN_B1_LISTENING,
  ...EN_B1_LISTENING_MORE, ...EN_B2_LISTENING, ...EN_B2_LISTENING_MORE, ...EN_C1_LISTENING, ...EN_C1_LISTENING_MORE]) {
  const len = (speed: 'slow' | 'natural') => time(TIMINGS[t.id][speed].at(-1)![1]);
  lines.push(`## ${t.level} · ${t.title} (${t.kind})`, '', `Durum: ${t.situation}`,
    `Sesler: ${Object.entries(t.voices).map(([name, voice]) => `${name} (${voice})`).join(', ')}. Yavaş ${len('slow')} (hız ${SPEEDS[t.level].slow}), Doğal ${len('natural')} (hız ${SPEEDS[t.level].natural}).`, '');
  const dialogue = Object.keys(t.voices).length > 1;
  for (const l of t.lines) lines.push(dialogue ? `**${l.speaker}:** ${plain(l.text)}` : plain(l.text), '');
  lines.push(`Kelimeler: ${Object.entries(t.glosses).map(([k, g]) => `${headword(k, g)} (${g.tr})`).join(', ')}.`, '');
  [...t.questions, ...(MORE_QUESTIONS[t.id] ?? [])].forEach((q, i) => {
    lines.push(`${i + 1}. ${i >= 3 ? '(yeni) ' : ''}${q.prompt}`, `   - **${q.options[0]}** · ${q.options.slice(1).join(' · ')}`, `   - Açıklama: ${q.explanation}`);
  });
  lines.push('');
}
writeFileSync(new URL('../docs/dinleme-metinleri.md', import.meta.url), `${lines.join('\n').replace(/\n+$/, '')}\n`);
console.log('docs/dinleme-metinleri.md written');
