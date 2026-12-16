// Writes docs/okuma-hikayeleri.md: every story with its full text, glossed words and questions, for the teacher's check.
// Run: node scripts/story-list.ts
import { writeFileSync } from 'node:fs';
import { EN_A1_STORIES } from '../src/reading/en-a1-stories.ts';
import { EN_A2_STORIES } from '../src/reading/en-a2-stories.ts';
import { EN_B1_STORIES } from '../src/reading/en-b1-stories.ts';
import { EN_B2_STORIES } from '../src/reading/en-b2-stories.ts';
import { EN_C1_STORIES } from '../src/reading/en-c1-stories.ts';
import { glossNote, headword, wordCount } from '../src/reading/reading-types.ts';

const lines = ['# İngilizce okuma hikâyeleri (A1–C1) – kontrol listesi', '',
  'Dil Köprüsü, D4a (A1–A2), D4b (B1–B2) ve D4c (C1). Uygulama için yazılmış özgün metinler: A1–B2 seviye başına 2 hikâye, C1 4 hikâye; her biri 3 bölüm.',
  'Metinde **kalın** kelimelere uygulamada dokunulur; Türkçe anlamı çıkar ve “Desteme ekle” ile kelime destesine eklenir.',
  'Sorularda doğru cevap **kalın** ve ilk sıradadır; uygulamada şıkların yeri karışıktır (A–D).', ''];
for (const story of [...EN_A1_STORIES, ...EN_A2_STORIES, ...EN_B1_STORIES, ...EN_B2_STORIES, ...EN_C1_STORIES]) {
  lines.push(`## ${story.level} · ${story.title}`, '', `*${story.summary}*`, '');
  story.chapters.forEach((c, n) => {
    lines.push(`### Bölüm ${n + 1}: ${c.title} (${wordCount(c)} kelime)`, '');
    for (const p of c.paragraphs) lines.push(p.replace(/\[\[(.+?)\]\]/g, '**$1**'), '');
    lines.push('**Kelimeler**', '');
    for (const [key, g] of Object.entries(c.glosses)) {
      const note = glossNote(key, g);
      lines.push(`- ${headword(key, g)} (${g.pos}): ${g.tr}${note ? ` — ${note}` : ''}`);
    }
    lines.push('', '**Sorular**', '');
    c.questions.forEach((q, i) => {
      lines.push(`${i + 1}. ${q.prompt}`, `   **${q.options[0]}** · ${q.options.slice(1).join(' · ')}`, `   *${q.explanation}*`);
    });
    lines.push('');
  });
}
writeFileSync(new URL('../docs/okuma-hikayeleri.md', import.meta.url), `${lines.join('\n').replace(/\n+$/, '')}\n`);
console.log('docs/okuma-hikayeleri.md written');
