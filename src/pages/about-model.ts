// Stage D7b: the About and Privacy page's contact address, real content counts and privacy sentences (pure, tested).
import { GRAMMAR } from '../grammar/grammar.ts';
import { STORIES } from '../reading/stories.ts';
import { LISTENING } from '../listening/listening.ts';
import { SPEAKING } from '../speaking/speaking.ts';

export const CONTACT_EMAIL = 'dilkoprusu.ai@gmail.com';
export const ABOUT_UPDATED = 'Aralık 2026';

/** The real counts of the English content ("50 dil bilgisi konusu · 20 hikâye · …"). */
export function contentSummary(): string {
  return [
    `${GRAMMAR.en.length} dil bilgisi konusu`,
    `${STORIES.en.length} hikâye`,
    `${LISTENING.en.length} dinleme`,
    `${SPEAKING.en.length} konuşma görevi`,
    'seviye testi',
  ].join(' · ');
}

export const PRIVACY_POINTS = [
  'Hesap yok, şifre yok. Adını, e-postanı veya yaşını hiç sormuyoruz.',
  'Reklam yok, çerez yok, ziyaretçi sayacı yok.',
  'Seviyen, sonuçların ve kelime desten yalnızca bu cihazda, bu tarayıcıda durur. Bize gönderilmez; bizim bir sunucumuz yok.',
  'Konuşma kaydın yalnızca o anda cihazının belleğinde durur. Hiçbir yere gönderilmez, kaydedilmez; ekrandan çıkınca silinir. Mikrofon yalnızca kayıt düğmesine dokununca açılır.',
  'Uygulama dosyaları ile dinlediğin ya da indirdiğin ses kayıtları, internetsiz de çalışsın diye tarayıcının önbelleğinde tutulur. Yedek dosyası yalnızca sen indirince oluşur ve cihazında kalır.',
];
