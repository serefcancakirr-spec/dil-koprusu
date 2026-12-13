// Every localStorage key Dil Köprüsü writes. Never rename a key and never change the shape of what it holds.
// "Bu cihazdaki verilerimi sil" removes exactly these keys.
export const PROFILE_KEY = 'dil-koprusu:profile:v1';
/** Stage D3a (teacher approved): finished grammar topics, last practice score and date. */
export const GRAMMAR_KEY = 'dil-koprusu:grammar:v1';
export const APP_STORAGE_KEYS = [PROFILE_KEY, GRAMMAR_KEY] as const;
