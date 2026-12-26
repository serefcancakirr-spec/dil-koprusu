// Writes docs/dil-bilgisi-konulari.md: every grammar topic with its full text, for the teacher's check.
// Run: node scripts/grammar-list.ts
import { writeFileSync } from 'node:fs';
import { EN_A1 } from '../src/grammar/en-a1.ts';
import { EN_A2 } from '../src/grammar/en-a2.ts';
import { EN_B1 } from '../src/grammar/en-b1.ts';
import { EN_B2 } from '../src/grammar/en-b2.ts';
import { EN_C1 } from '../src/grammar/en-c1.ts';
import { WHICH } from '../src/grammar/grammar-types.ts';
import { EXTRA } from '../src/grammar/grammar.ts';

const lines = ['# İngilizce dil bilgisi konuları (A1–C1) – kontrol listesi', '',
  'Dil Köprüsü, D3a (A1–A2), D3b (B1–B2) ve D3c (C1). Her konuda: Ne zaman?, yapı tablosu, 4 örnek, Dikkat! kutusu ve 5 alıştırma. E6a (A1–B1) ve E6b (B2–C1): her konuda 4 yeni örnek (8 örnek) ve İngilizce anlatım; E7b (B2–C1) ve E7c (A1–B1): “Ne zaman?” metinleri sadeleştirildi.',
  'Alıştırmalarda doğru cevap **kalın** ve ilk sıradadır; uygulamada şıkların yeri karışıktır (A–D).', ''];
for (const [name, topics] of [['A1', EN_A1], ['A2', EN_A2], ['B1', EN_B1], ['B2', EN_B2], ['C1', EN_C1]] as const) {
  lines.push(`## ${name}`, '');
  topics.forEach((t, n) => {
    lines.push(`### ${name}.${n + 1} · ${t.title}`, '', `*${t.hint}*`, '', `**Ne zaman?** ${t.when}`, '');
    lines.push(`| ${t.table.head.map((h) => h || ' ').join(' | ')} |`, `|${t.table.head.map(() => ' --- ').join('|')}|`);
    for (const row of t.table.rows) lines.push(`| ${row.join(' | ')} |`);
    lines.push('', '**Örnekler**', '');
    for (const [en, tr] of t.examples) lines.push(`- ${en} = ${tr}`);
    const extra = EXTRA[t.id];
    if (extra) for (const [en, tr] of extra.examples) lines.push(`- (yeni) ${en} = ${tr}`);
    lines.push('', `**Dikkat!** ${t.warning}`, '');
    if (extra?.en) {
      lines.push('**İngilizce anlatım (English)**', '', `**When?** ${extra.en.when}`, '');
      lines.push(`| ${extra.en.head.map((h) => h || ' ').join(' | ')} |`, `|${extra.en.head.map(() => ' --- ').join('|')}|`);
      for (const row of extra.en.rows ?? t.table.rows) lines.push(`| ${row.join(' | ')} |`);
      lines.push('', `**Watch out!** ${extra.en.warning}`, '');
    }
    lines.push('**Alıştırma**', '');
    t.exercises.forEach((e, i) => {
      lines.push(`${i + 1}. ${e.prompt === WHICH ? WHICH : e.prompt.replace(/____/g, "\\_\\_\\_\\_")}  `, `   **${e.options[0]}** / ${e.options.slice(1).join(' / ')}  `, `   *${e.explanation.replace(/\*\*/g, '')}*`);
    });
    lines.push('');
  });
}
writeFileSync(new URL('../docs/dil-bilgisi-konulari.md', import.meta.url), lines.join('\n'));
console.log('docs/dil-bilgisi-konulari.md');
