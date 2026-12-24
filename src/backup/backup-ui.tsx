// Stage D7c: "Kayıtlarım · Yedekle ve geri yükle" on the About page, and whether the browser keeps the data.
// The backup file is made on the device and downloaded; restoring replaces this device's Dil Köprüsü data after a
// warning; nothing is sent anywhere (see backup-model.ts).
import { useEffect, useRef, useState } from 'react';
import { Button, Card } from '../components/ui';
import { backupDate, backupFileName, makeBackup, parseBackup, readAll, restoreBackup, summaryOf, type Backup } from './backup-model';
import { keepStatus, type KeepStatus } from './keep';

const store = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

type Step =
  | { name: 'idle'; note?: string }
  | { name: 'confirm'; file: string; backup: Backup }
  | { name: 'restored' }
  | { name: 'failed' };

const REFUSED: Record<'too-big' | 'not-backup' | 'empty' | 'unreadable', string> = {
  'too-big': 'Bu dosya bir Dil Köprüsü yedeği olamayacak kadar büyük. Hiçbir şey değişmedi.',
  'not-backup': 'Bu dosya bir Dil Köprüsü yedeği değil. Hiçbir şey değişmedi.',
  empty: 'Bu yedekte hiç kayıt yok. Hiçbir şey değişmedi.',
  unreadable: 'Dosya okunamadı. Hiçbir şey değişmedi.',
};

export function BackupPanel() {
  const local = store();
  const [step, setStep] = useState<Step>({ name: 'idle' });
  const [keep, setKeep] = useState<KeepStatus | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const here = local ? summaryOf(readAll(local)) : [];

  useEffect(() => {
    void keepStatus().then(setKeep);
  }, []);

  const download = () => {
    if (!local) return;
    const now = new Date();
    const url = URL.createObjectURL(new Blob([makeBackup(local, now)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = backupFileName(now);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const choose = async (file: File | undefined) => {
    if (input.current) input.current.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setStep({ name: 'idle', note: REFUSED['too-big'] });
    let text: string;
    try {
      text = await file.text();
    } catch {
      return setStep({ name: 'idle', note: REFUSED.unreadable });
    }
    const parsed = parseBackup(text, file.size);
    setStep(parsed.ok ? { name: 'confirm', file: file.name, backup: parsed.backup } : { name: 'idle', note: REFUSED[parsed.reason] });
  };

  return (
    <section className="mt-8" data-testid="about-backup">
      <h2 className="text-xl font-bold">Kayıtlarım · Yedekle ve geri yükle</h2>
      <Card className="mt-2">
        {step.name === 'confirm' ? (
          <div data-testid="backup-confirm">
            <p className="font-bold">{step.file} · {backupDate(step.backup.createdAt)} tarihinde alınmış</p>
            <p className="mt-1 text-[15px] text-[var(--muted)]" data-testid="backup-confirm-summary">İçinde: {summaryOf(step.backup.data).join(' · ')}</p>
            <p className="mt-3 rounded-[12px] border border-[#f0d58a] bg-[#fff8e6] p-3 text-[15px] text-[#5b4a14]" data-testid="backup-warning">
              ⚠️ Bu yedek, bu cihazdaki Dil Köprüsü kayıtlarının <b>yerine geçer</b>.
              {here.length ? ` Şu anki kayıtların (${here.join(' · ')}) silinir.` : ''} Başka sitelerin verilerine dokunulmaz.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Button kind="main" testId="button-restore-yes" onClick={() => setStep(local && restoreBackup(local, step.backup) ? { name: 'restored' } : { name: 'failed' })}>
                Evet, geri yükle
              </Button>
              <Button testId="button-restore-no" onClick={() => setStep({ name: 'idle' })}>Vazgeç</Button>
            </div>
          </div>
        ) : step.name === 'restored' ? (
          <div data-testid="backup-restored">
            <p className="font-bold">✅ Yedek geri yüklendi.</p>
            <p className="mt-1 text-[15px] text-[var(--muted)]">Uygulama yeniden açılınca kayıtların görünecek.</p>
            <Button kind="cta" className="mt-3" testId="button-restore-continue" onClick={() => { window.location.hash = '#/'; window.location.reload(); }}>Devam et</Button>
          </div>
        ) : step.name === 'failed' ? (
          <div data-testid="backup-failed">
            <p className="font-bold">Tarayıcı yedeği yazmaya izin vermedi.</p>
            <p className="mt-1 text-[15px] text-[var(--muted)]">Eski kayıtların yerinde bırakıldı.</p>
            <Button className="mt-3" testId="button-restore-back" onClick={() => setStep({ name: 'idle' })}>Tamam</Button>
          </div>
        ) : (
          <div>
            <p className="font-semibold" data-testid="backup-here">
              {here.length ? <>Bu cihazda: {here.join(' · ')}</> : 'Bu cihazda henüz yedeklenecek bir kaydın yok.'}
            </p>
            <p className="mt-1 text-[15px] leading-relaxed text-[var(--muted)]">
              Kayıtların yalnızca bu tarayıcıda. Telefon değiştirirsen ya da tarayıcının verilerini silersen kaybolur. Ara sıra yedek al; dosya
              cihazına iner, hiçbir yere gönderilmez. Yeni cihaza taşımak için dosyayı oraya gönder ve “Yedekten geri yükle”ye dokun.
            </p>
            {step.note && <p className="mt-2 font-semibold text-[#8a2a1f]" role="alert" data-testid="backup-note">{step.note}</p>}
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {here.length > 0 && <Button kind="cta" testId="button-backup-download" onClick={download}>⬇ Yedek dosyasını indir</Button>}
              <Button testId="button-backup-restore" onClick={() => input.current?.click()}>⬆ Yedekten geri yükle</Button>
            </div>
            <input ref={input} type="file" accept="application/json,.json" className="hidden" data-testid="input-backup-file" onChange={(e) => void choose(e.target.files?.[0])} />
          </div>
        )}
      </Card>
      {keep && keep !== 'unknown' && (
        <Card className="mt-3" testId="keep-status">
          <p className="text-[15px]" data-state={keep}>
            {keep === 'kept' ? (
              <><b>🔒 Kayıtların korunuyor.</b> <span className="text-[var(--muted)]">Tarayıcı, yer azalınca bile Dil Köprüsü’nün kayıtlarını silmeyecek.</span></>
            ) : (
              <><b>Tarayıcı, yer azalınca kayıtlarını silebilir.</b> <span className="text-[var(--muted)]">Yedek almanı öneririz.</span></>
            )}
          </p>
        </Card>
      )}
    </section>
  );
}
