// Stage D7b: the About and Privacy page's contact address, real content counts and privacy sentences (pure, tested).
import { idsOf } from '../content/content-model.ts';

export const CONTACT_EMAIL = 'dilkoprusu.ai@gmail.com';
export const ABOUT_UPDATED = 'Aralık 2026';
/** Stage H2: the teacher's Google Form for opinions and mistakes (anonymous; the app only links to it, it sends nothing). */
export const FEEDBACK_URL = 'https://forms.gle/NbYAGtCPv4WLYqvz6';
export const FEEDBACK_PRIVACY = 'Görüşünü yaz bağlantısı Google Formlar’ı açar. Orada yazdıkların Google’a ve öğretmenimize gider; adını yazmana gerek yok. Uygulama oraya senin hakkında hiçbir şey göndermez.';

/** The real counts of the English content ("50 dil bilgisi konusu · 20 hikâye · …"). */
export function contentSummary(): string {
  return [
    `${idsOf('en', 'topics').length} dil bilgisi konusu`,
    `${idsOf('en', 'stories').length} hikâye`,
    `${idsOf('en', 'tracks').length} dinleme`,
    `${idsOf('en', 'tasks').length} konuşma görevi`,
    `${idsOf('en', 'writing').length} yazma görevi`,
    'seviye testi',
  ].join(' · ');
}

export const PRIVACY_POINTS = [
  'Hesap yok, şifre yok. Adını, e-postanı veya yaşını hiç sormuyoruz.',
  'Reklam yok, çerez yok, ziyaretçi sayacı yok.',
  'Seviyen, sonuçların ve kelime desten yalnızca bu cihazda, bu tarayıcıda durur. Bize gelmez, zaten bir sunucumuz yok.',
  'Ses kaydın sadece o an cihazının belleğinde durur. Hiçbir yere gönderilmez, saklanmaz, ekrandan çıkınca silinir. Mikrofon da sadece kayıt düğmesine dokununca açılır.',
  'Uygulama internetsiz de çalışsın diye dosyaları ve dinlediğin ses kayıtları tarayıcının önbelleğinde durur. Yedek dosyası sadece sen indirince oluşur ve cihazında kalır.',
  ...(FEEDBACK_URL ? [FEEDBACK_PRIVACY] : []),
];
