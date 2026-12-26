// Writes docs/seviye-testi-sorulari.md: every placement question with its answer and explanation, for teachers to check.
// Usage: node scripts/question-list.ts
import { writeFileSync } from 'node:fs';
import { PLACEMENT_DE } from '../src/placement/placement-de.ts';
import { PLACEMENT_EN } from '../src/placement/placement-en.ts';
import type { SourceQuestion } from '../src/placement/placement-model.ts';

const SKILL = { grammar: 'Dil bilgisi', vocabulary: 'Kelime', reading: 'Okuma' };
function section(title: string, note: string, qs: SourceQuestion[]): string {
  const rows = qs.map((q, i) => [
    `### ${i + 1}. ${q.level} · ${SKILL[q.skill]} (\`${q.id}\`)`,
    `*${q.instruction}*`,
    q.text ? `> ${q.text}` : '',
    `**${q.prompt}**`,
    q.options.map((o, k) => (k === 0 ? `- ✅ **${o}**` : `- ${o}`)).join('\n'),
    `Açıklama: ${q.explanation}`,
  ].filter(Boolean).join('\n\n'));
  return `## ${title}\n\n${note}\n\n${rows.join('\n\n---\n\n')}\n`;
}
const md = `# Dil Köprüsü – seviye testi soruları (D2)

İngilizce 30 özgün soru, her seviyeden (A1–C1) 6 tane (Aşama E4); Almanca 20 soru, her seviyeden 4 tane (gizli, Almanca öğretmeni kontrol edecek).
Doğru cevap ✅ ile ilk sırada; uygulamada şıkların yeri karışık.
Kural: İngilizce bir seviyede 6 sorudan en az 4 doğru = o seviye geçildi; 3'ten az doğru olunca test biter (Almanca: 4 sorudan 3, 2'den az olunca biter).
Bir düzeltme varsa soru numarasını ve kodunu (ör. \`en-b1-2\`) yazmanız yeterli.

${section('İngilizce (yayında)', 'İngilizce öğretmenimizin kontrolü için.', PLACEMENT_EN)}
${section('Almanca (gizli – Almanca öğretmeninin kontrolünü bekliyor)', 'Bu test, bir Almanca öğretmeni kontrol edip onay verene kadar uygulamada görünmez.', PLACEMENT_DE)}`;
writeFileSync(new URL('../docs/seviye-testi-sorulari.md', import.meta.url), md);
console.log('docs/seviye-testi-sorulari.md written');
