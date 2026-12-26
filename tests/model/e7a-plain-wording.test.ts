// Stage E7a: plain, human Turkish wording (teacher chose "sınıftaki öğretmen": sen dili, short and warm, no slogans, no long lists).
// Only display texts changed; this keeps the approved sentences in place and the old "AI-sounding" patterns out of the screens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../../src/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const screens = [
  ...readdirSync(new URL('pages/', root)).filter((f) => /\.tsx?$/.test(f)).map((f) => `pages/${f}`),
  'App.tsx', 'components/error-screen.tsx', 'audio/level-audio-box.tsx', 'backup/backup-ui.tsx', 'install/install-guide.tsx', 'install/install-model.ts', 'languages.ts',
];
const all = screens.map((f) => [f, read(f)] as const);

test('the approved samples are on the screens as approved', () => {
  const approved: [string, string][] = [
    ['pages/choose-language.tsx', 'Merhaba, ben Menti!'],
    ['pages/choose-language.tsx', 'Hangi dili çalışmak istersin?'],
    ['pages/choose-language.tsx', '’den C1’e kadar, açıklamalar Türkçe. Ücretsiz, reklam da yok.'],
    ['pages/language-home.tsx', '15 dakikalık kısa bir test çöz, seviyeni birlikte bulalım. Acele etme, süre yok. İstersen seviyeni kendin de seçebilirsin.'],
    ['pages/week-card.tsx', 'Bu hafta daha başlamadın. Küçük bir şey yeter: bir hikâye bölümü, bir dinleme ya da birkaç kelime.'],
    ['pages/week-card.tsx', 'Bir gün içinde ne çalışırsan çalış, o gün işaretlenir.'],
    ['pages/speaking-pages.tsx', 'Sesli konuşmak en zoru, ama bak bitirdin. İstersen bir daha dene.'],
    ['pages/words-pages.tsx', 'kelimenin hepsini tekrar ettin, bugünlük yeter. Yarın görüşürüz!'],
    ['pages/week-card.tsx', "week.count ? `Bu hafta ${week.count} gün çalıştın` : 'Bu hafta'"],
    ['pages/not-found.tsx', 'Bu sayfayı bulamadım, bağlantı eski olabilir. Merak etme, kayıtların yerinde.'],
  ];
  for (const [file, text] of approved) assert.ok(read(file).includes(text), `${file}: ${text}`);
});

test('the old "AI-sounding" patterns are gone from the screens', () => {
  const banned = ['köprü kuralım', 'Harika', 'harika gidiyorsun', 'öneririz', 'kendi aşamasında', 'sonraki ${later', 'okunamayan eski',
    'Ücretsiz ve reklamsız', 'Yaklaşık 15 dakikalık', 'göz atabilirsin', 'sorular zor geldi; sorun değil', 'Üzgünüm'];
  for (const [file, s] of all) for (const b of banned) assert.ok(!s.includes(b), `${file}: "${b}"`);
});

test('the privacy promises are still said plainly', () => {
  const about = read('pages/about-model.ts');
  assert.match(about, /Hesap yok, şifre yok/);
  assert.match(about, /Bize gelmez, zaten bir sunucumuz yok/);
  assert.match(about, /Hiçbir yere gönderilmez, saklanmaz, ekrandan çıkınca silinir/);
  assert.match(read('pages/speaking-pages.tsx'), /Ses kaydın sadece bu sayfa açıkken durur ve hiçbir yere gönderilmez/);
});
