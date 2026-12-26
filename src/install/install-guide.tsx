// Stage D8: "Uygulamayı nasıl kurarım?" at #/kurulum (with or without a chosen language). Three tabs (the device's tab opens
// first; not saved), numbered steps, a true note about where the saved data is, and a black-and-white A4 sheet to print
// with a QR code of the site's address (made on the device with the open-source `qrcode` library, loaded only for printing).
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { BackLink, Button, Card } from '../components/ui';
import { CONTACT_EMAIL } from '../pages/about-model';
import { DEVICES, DEVICE_TABS, STORAGE_NOTE, guessDevice, shortAddress, siteAddress, stepsFor, type Device } from './install-model';

const address = () => siteAddress(window.location.origin, import.meta.env.BASE_URL);

/** "{key:⋮}" → a small key cap. */
function withKeys(text: string): ReactNode[] {
  return text.split(/(\{key:[^}]+\})/).map((part, i) => {
    const key = /^\{key:([^}]+)\}$/.exec(part);
    return key ? (
      <span key={i} className="mx-0.5 inline-block rounded-[8px] border-[1.5px] border-[var(--line)] bg-[var(--card)] px-2 font-bold text-[var(--main)]">{key[1]}</span>
    ) : (
      part
    );
  });
}

function PrintSheet({ qr }: { qr: string }) {
  const site = shortAddress(address());
  return createPortal(
    <div className="install-print-sheet" data-testid="install-print" aria-hidden="true">
      <h1>Dil Köprüsü’nü telefonuna kur</h1>
      <p className="lead">A1’den C1’e İngilizce, açıklamalar Türkçe. Ücretsiz, reklam yok, hesap açman da gerekmiyor. Kayıtların sadece senin cihazında kalır.</p>
      <div className="qr-box">
        <div className="qr" data-testid="install-print-qr" dangerouslySetInnerHTML={{ __html: qr }} />
        <div>
          <p className="big">Kamerayla bu kodu okut</p>
          <p>ya da adresi yaz:<br /><b data-testid="install-print-address">{site}</b></p>
        </div>
      </div>
      <div className="cols">
        {(['android', 'ios'] as const).map((d) => (
          <div key={d} className="col">
            <p className="big">{DEVICE_TABS[d].name} ({DEVICE_TABS[d].browser})</p>
            <ol>{stepsFor(d, site).slice(1).map((s) => <li key={s.title}>{s.title}</li>)}</ol>
          </div>
        ))}
      </div>
      <p className="small">Uygulamadaki “Hakkında ve Gizlilik” sayfası ne kaydedildiğini anlatır. Soru ve hata bildirimi: {CONTACT_EMAIL} · AI Kulübü</p>
    </div>,
    document.body,
  );
}

export function InstallGuide({ backLabel, onBack }: { backLabel: string; onBack: () => void }) {
  const [device, setDevice] = useState<Device>(() => guessDevice(navigator.userAgent, navigator.maxTouchPoints));
  const [qr, setQr] = useState<string | null>(null);
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    if (!printing || !qr) return;
    const html = document.documentElement;
    html.classList.add('install-printing');
    const done = () => {
      html.classList.remove('install-printing');
      setPrinting(false);
    };
    window.addEventListener('afterprint', done, { once: true });
    window.print();
    return () => window.removeEventListener('afterprint', done);
  }, [printing, qr]);

  const print = async () => {
    if (!qr) {
      const { toString } = await import('qrcode');
      setQr(await toString(address(), { type: 'svg', margin: 1, errorCorrectionLevel: 'M' }));
    }
    setPrinting(true);
  };

  const tab = DEVICE_TABS[device];
  return (
    <article data-testid="install-guide">
      <BackLink onClick={onBack} testId="button-install-top-back">{backLabel.replace(/ sayfasına dön$/, ' sayfası').replace(/ seçimine dön$/, ' seçimi')}</BackLink>
      <h1 className="text-3xl font-bold">Uygulamayı nasıl kurarım?</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">
        Dil Köprüsü’nü bir kez kurarsan ana ekrandan bir uygulama gibi açılır, internetsiz de çalışır. Mağaza, hesap ya da ücret yok.
      </p>
      <div className="mt-4 flex gap-2" role="tablist" aria-label="Cihaz">
        {DEVICES.map((d) => (
          <button
            key={d}
            type="button"
            role="tab"
            aria-selected={d === device}
            onClick={() => setDevice(d)}
            className={`min-h-12 flex-1 basis-0 rounded-[12px] px-2 py-1 text-center ${d === device ? 'bg-[var(--main)] text-white' : 'border-[1.5px] border-[var(--line)] bg-[var(--card)] text-[var(--main)] hover:border-[var(--main)]'}`}
            data-testid={`install-tab-${d}`}
          >
            <span className="block text-base font-bold leading-tight">{DEVICE_TABS[d].icon} {DEVICE_TABS[d].name}</span>
            <span className="block text-xs leading-tight">{DEVICE_TABS[d].browser}</span>
          </button>
        ))}
      </div>
      <Card className="mt-3" testId="install-steps">
        <ol className="grid gap-4" aria-label={`${tab.name} için adımlar`}>
          {stepsFor(device, shortAddress(address())).map((step, i) => (
            <li key={step.title} className="flex items-start gap-3" data-testid={`install-step-${i + 1}`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--main)] font-bold text-white" aria-hidden="true">{i + 1}</span>
              <div>
                <p className="font-bold">{step.title}</p>
                <p className="text-[15px] leading-relaxed text-[var(--muted)]">{withKeys(step.text)}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>
      <Card className="mt-3">
        <p className="font-bold">✅ Kurulduğunu nasıl anlarım?</p>
        <p className="text-[15px] text-[var(--muted)]">Uygulama adres çubuğu olmadan, kendi penceresinde açılır.</p>
      </Card>
      <p className="mt-3 rounded-[12px] border border-[#f0d58a] bg-[#fff8e6] p-3 text-[15px] text-[#5b4a14]" data-testid="install-storage-note">💡 {STORAGE_NOTE[device]}</p>

      <section className="mt-6" data-testid="install-print-box">
        <h2 className="text-xl font-bold">Velilere ve öğrencilere</h2>
        <Card className="mt-2">
          <p className="text-[15px] leading-relaxed text-[var(--muted)]">
            Siyah-beyaz tek sayfa: sitenin QR kodu, adresi ve Android ile iPhone adımları. Dağıtabilir ya da sınıf panosuna asabilirsin.
          </p>
          <Button kind="cta" className="mt-3" testId="button-install-print" onClick={() => void print()}>🖨️ Yazdır</Button>
        </Card>
      </section>

      <Button className="mt-6 w-full sm:w-auto" testId="button-install-back" onClick={onBack}>← {backLabel}</Button>
      {qr && <PrintSheet qr={qr} />}
    </article>
  );
}

/** "📲 Uygulamayı nasıl kurarım?" – hidden inside the installed app. */
export function InstallGuideLink({ standalone, onOpen, testId }: { standalone: boolean; onOpen: () => void; testId: string }) {
  if (standalone) return null;
  return (
    <button type="button" onClick={onOpen} className="min-h-11 px-2 font-semibold text-[var(--main)] underline" data-testid={testId}>
      📲 Uygulamayı nasıl kurarım?
    </button>
  );
}
