// The languages and levels of Dil Köprüsü (decided with the teacher: English and German first, more later;
// everyone 12+, starting at A1 and going up to the advanced levels). Pure data, tested in tests/model.

export type LanguageId = 'en' | 'de';

export interface Language {
  id: LanguageId;
  /** Turkish name shown in the app. */
  name: string;
  /** The language's own name. */
  nativeName: string;
  flag: string;
  /** A short greeting in that language, shown on its button. */
  hello: string;
}

export const LANGUAGES: readonly Language[] = [
  { id: 'en', name: 'İngilizce', nativeName: 'English', flag: '🇬🇧', hello: 'Hello!' },
  { id: 'de', name: 'Almanca', nativeName: 'Deutsch', flag: '🇩🇪', hello: 'Hallo!' },
];

/** CEFR levels in learning order. C2 may be added later if the teacher wants it. */
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;
export type Level = (typeof LEVELS)[number];

export function languageById(id: string): Language | undefined {
  return LANGUAGES.find((language) => language.id === id);
}

/** Text shown after a language is chosen while its lessons are not ready yet. */
export function comingSoonText(language: Language): string {
  return `${language.name} dersleri yakında burada. Bölümleri birer birer açacağız.`;
}

/** The six parts of the app (D1: shown as "yakında" tiles; each arrives in its own stage). */
export const SECTIONS = [
  { id: 'grammar', icon: '📘', name: 'Dil bilgisi', note: 'Kısa Türkçe anlatım', stage: 'D3' },
  { id: 'reading', icon: '📖', name: 'Okuma', note: 'Bölüm bölüm hikâyeler', stage: 'D4' },
  { id: 'listening', icon: '🎧', name: 'Dinleme', note: 'Yavaş ve doğal hız', stage: 'D5' },
  { id: 'speaking', icon: '🗣️', name: 'Konuşma', note: 'Dinle, kaydet, karşılaştır', stage: 'D6' },
  { id: 'writing', icon: '✍️', name: 'Yazma', note: 'Kısa metinler yaz, örnekle karşılaştır', stage: 'H4' },
  { id: 'games', icon: '🎲', name: 'Oyunlar', note: 'Kelime eşleştirme, cümle kur, dinle ve yaz, sıra sende', stage: 'F1' },
  { id: 'words', icon: '🃏', name: 'Kelime destem', note: 'Günde en fazla 20 tekrar', stage: 'D4' },
  { id: 'roadmap', icon: '🧭', name: 'Yol haritası', note: 'A1 → C1', stage: 'D2' },
] as const;

/** "What you will be able to do" at each level (Turkish summary of the CEFR global scale, written for the app). */
export const CAN_DO: Record<Level, string> = {
  A1: 'Kendini tanıtır, basit sorular sorar ve cevaplarsın.',
  A2: 'Kendini, aileni ve günlük işlerini anlatırsın.',
  B1: 'Yolculukta idare eder, deneyimlerini ve planlarını anlatırsın.',
  B2: 'Bildiğin konularda akıcı konuşur, uzun metinlerin ana fikrini anlarsın.',
  C1: 'Zor metinleri anlar, düşüncelerini düzenli ve esnek biçimde anlatırsın.',
};

/**
 * Which languages learners can choose (Stage D7a, teacher's choice B): German stays hidden until a German teacher has
 * checked its content. A German level saved before is kept, only its card is not shown. Set `de: true` after the check.
 */
export const LANGUAGE_PUBLISHED: Record<LanguageId, boolean> = { en: true, de: false };

/**
 * Which placement tests learners can take. German stays hidden until a German teacher has checked it
 * (teacher's decision, Stage D2). Set `de: true` only after that check.
 */
export const PLACEMENT_PUBLISHED: Record<LanguageId, boolean> = { en: true, de: false };
