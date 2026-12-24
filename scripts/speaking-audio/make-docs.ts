// Writes docs/konusma-gorevleri.md (the teacher's check list of the 30 "30 saniye konuş" tasks) from the app's own task
// data, so the list never differs from the app. Run after changing a task: node scripts/speaking-audio/make-docs.ts
// (tests/model/d7b-about.test.ts fails while the file is out of date). Durations come from the MP3 size (40 kbit/s).
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SPEAKING } from '../../src/speaking/speaking.ts';
import { SPEEDS } from '../../src/listening/listening.ts';
import { modelWordCount } from '../../src/speaking/speaking-types.ts';
import { LEVELS } from '../../src/languages.ts';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const DOCS_FILE = `${ROOT}docs/konusma-gorevleri.md`;

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const length = (file: string) => clock(Math.round(statSync(`${ROOT}public/audio/en/${file}.mp3`).size / 5000));

export function speakingDocs(): string {
  const out = [
    '# İngilizce konuşma görevleri (A1–C1) – kontrol listesi',
    '',
    'Dil Köprüsü, D6a (A1–A2), D6b (B1–B2) ve D6c (C1). Uygulama için yazılmış özgün görevler: seviye başına 6 “30 saniye konuş” görevi.',
    'Öğrenci görevi okur, yardımcı kalıplara bakarak 30 saniye konuşur (kaydı yalnızca cihazında kalır), sonra örnek cevabı dinler.',
    'Örnek cevaplar Kokoro ile bir kez kaydedildi (Yavaş ve Doğal). Gölge konuşma, 30 dinleme metnini kullanır (`dinleme-metinleri.md`).',
    '',
    'Bu dosya uygulamanın kendi verisinden üretilir: `node scripts/speaking-audio/make-docs.ts`. Elle değiştirmeyin.',
  ];
  for (const level of LEVELS) {
    const tasks = SPEAKING.en.filter((t) => t.level === level);
    if (!tasks.length) continue;
    out.push('', `## ${level}`);
    tasks.forEach((t, i) => {
      const { slow, natural } = SPEEDS[level];
      out.push(
        '',
        `### ${level}.${i + 1} · ${t.icon} ${t.title}`,
        '',
        `**Görev:** ${t.task}`,
        '',
        `**Yardımcı kalıplar:** ${t.phrases.join(' · ')}`,
        '',
        `**Örnek cevap** (${t.model.voice} · ${modelWordCount(t)} kelime · Yavaş ${length(`${t.id}-slow`)} (hız ${slow}), Doğal ${length(`${t.id}-natural`)} (hız ${natural})):`,
        '',
        t.model.text,
      );
    });
  }
  return out.join('\n') + '\n';
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const text = speakingDocs();
  const before = (() => { try { return readFileSync(DOCS_FILE, 'utf8'); } catch { return ''; } })();
  writeFileSync(DOCS_FILE, text);
  console.log(before === text ? 'unchanged' : `written ${DOCS_FILE}`);
}
