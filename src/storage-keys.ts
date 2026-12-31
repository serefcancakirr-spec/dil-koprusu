// Every localStorage key Dil Köprüsü writes. Never rename a key and never change the shape of what it holds.
// "Bu cihazdaki verilerimi sil" removes exactly these keys.
export const PROFILE_KEY = 'dil-koprusu:profile:v1';
/** Stage D3a (teacher approved): finished grammar topics, last practice score and date. */
export const GRAMMAR_KEY = 'dil-koprusu:grammar:v1';
/** Stage D4a (teacher approved): finished story chapters and the days with reading, for the weekly view. */
export const READING_KEY = 'dil-koprusu:reading:v1';
/** Stage D4a (teacher approved): the word deck (cards, next review dates, today's reviews, days with reviews). */
export const WORDS_KEY = 'dil-koprusu:words:v1';
/** Stage D5a (teacher approved): finished listening tracks and the days with listening, for the weekly view. */
export const LISTENING_KEY = 'dil-koprusu:listening:v1';
/** Stage D6a (teacher approved, option A): finished shadowing tracks and speaking tasks and their days; never audio. */
export const SPEAKING_KEY = 'dil-koprusu:speaking:v1';
/** Stage H4 (teacher approved, option 2A): finished writing tasks and their days; never the learner's text. */
export const WRITING_KEY = 'dil-koprusu:writing:v1';
export const APP_STORAGE_KEYS = [PROFILE_KEY, GRAMMAR_KEY, READING_KEY, WORDS_KEY, LISTENING_KEY, SPEAKING_KEY, WRITING_KEY] as const;
