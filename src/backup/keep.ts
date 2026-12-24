// Stage D7c: asks the browser to keep Dil Köprüsü's saved data when space runs low (navigator.storage.persist). No question
// appears: the browser decides. Asked after the first save (the language choice) and on later visits while not kept.
export type KeepStatus = 'kept' | 'not-kept' | 'unknown';

export async function askToKeep(): Promise<void> {
  try {
    if (navigator.storage?.persisted && !(await navigator.storage.persisted())) await navigator.storage.persist?.();
  } catch {
    /* the browser does not allow it: the About page says so */
  }
}

/** The browser's real answer, for the About page. */
export async function keepStatus(): Promise<KeepStatus> {
  try {
    if (!navigator.storage?.persisted) return 'unknown';
    return (await navigator.storage.persisted()) ? 'kept' : 'not-kept';
  } catch {
    return 'unknown';
  }
}
