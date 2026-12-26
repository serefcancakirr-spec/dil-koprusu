// Stage D7a: an address that does not lead to a screen (an old or mistyped link) shows this instead of an empty page.
import { BackLink, Button, Hero } from '../components/ui';
import type { Language } from '../languages';

export function NotFound({ language, onHome }: { language: Language; onHome: () => void }) {
  return (
    <section data-testid="not-found">
      <BackLink onClick={onHome} testId="button-not-found-top-back">{language.name} sayfası</BackLink>
      <Hero pose="surprised" title="Bu sayfa bulunamadı." text="Bu sayfayı bulamadım, bağlantı eski olabilir. Merak etme, kayıtların yerinde." testId="not-found-hero" />
      <Button kind="cta" className="mt-4 w-full" testId="button-not-found-home" onClick={onHome}>{language.name} sayfasına dön</Button>
    </section>
  );
}
