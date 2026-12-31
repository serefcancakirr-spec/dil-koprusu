// Stage D7b: "Hakkında ve Gizlilik" (#/hakkinda), opens with or without a chosen language (Google Play asks for a privacy
// page that is reachable at once). Every privacy sentence must stay true: `d7b-about` tests check the code (no other
// site is contacted, no cookies, the same storage keys). Update the text and "Son güncelleme" if any of it changes.
import type { ReactNode } from 'react';
import { BackLink, Button, Card, Hero } from '../components/ui';
import { BackupPanel } from '../backup/backup-ui';
import { ABOUT_UPDATED, CONTACT_EMAIL, FEEDBACK_URL, PRIVACY_POINTS, contentSummary } from './about-model';
import { FeedbackLink } from '../components/feedback-link';

function Part({ title, testId, children }: { title: string; testId: string; children: ReactNode }) {
  return (
    <section className="mt-6" data-testid={testId}>
      <h2 className="text-xl font-bold">{title}</h2>
      <Card className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">{children}</Card>
    </section>
  );
}

export function AboutPage({ backLabel, onBack, onInstallGuide, standalone }: { backLabel: string; onBack: () => void; onInstallGuide: () => void; standalone: boolean }) {
  return (
    <article data-testid="about-page">
      <BackLink onClick={onBack} testId="button-about-top-back">{backLabel.replace(/ sayfasına dön$/, ' sayfası').replace(/ seçimine dön$/, ' seçimi')}</BackLink>
      <h1 className="text-3xl font-bold">Hakkında ve Gizlilik</h1>
      <p className="mt-1 text-[15px] text-[var(--muted)]" data-testid="about-updated">Son güncelleme: {ABOUT_UPDATED}</p>
      <div className="mt-4">
        <Hero pose="wave" title="Merhaba! Ben Menti." text="Dil Köprüsü’nü bir AI Kulübü’nde bir öğretmen ve öğrencileri hazırladı. Ücretsiz, reklam yok." testId="about-hero" heading="h2" />
      </div>

      <Part title="Dil Köprüsü nedir?" testId="about-what">
        12 yaş ve üzeri herkes için İngilizce A1’den C1’e. Türkçe açıklamalı dil bilgisi, okuma hikâyeleri, dinleme ve konuşma çalışmaları, kelime destesi.
      </Part>
      <Part title="Ne var?" testId="about-content">
        <p data-testid="about-counts">{contentSummary()}</p>
        <p className="mt-2">
          Bütün metinler ve sorular uygulama için yazıldı; hiçbir kitaptan veya sınavdan kopyalanmadı. Ses kayıtları ücretsiz, açık kaynaklı bir ses
          modeliyle bir kez, internet olmadan yapıldı.
        </p>
      </Part>
      <Part title="Almanca" testId="about-german">Almanca da gelecek. Önce bir Almanca öğretmeni içeriği kontrol edecek.</Part>
      <Part title="Bir hata mı buldun?" testId="about-contact">
        Yanlış bir cevap, yazım hatası ya da çalışmayan bir şey gördüysen bize yaz:{' '}
        <a className="font-semibold text-[var(--main)] underline" href={`mailto:${CONTACT_EMAIL}`} data-testid="about-email">{CONTACT_EMAIL}</a>
        {FEEDBACK_URL && (
          <p className="mt-2" data-testid="about-feedback">
            Uygulama hakkında ne düşündüğünü de merak ediyoruz. Adını yazmadan anlatabilirsin:<FeedbackLink testId="link-about-feedback" />
          </p>
        )}
      </Part>

      {!standalone && (
        <Part title="Telefona kurmak" testId="about-install">
          Dil Köprüsü’nü ana ekrana bir uygulama gibi kurabilirsin; internetsiz de çalışır.{' '}
          <button type="button" className="font-semibold text-[var(--main)] underline" onClick={onInstallGuide} data-testid="link-about-install">Uygulamayı nasıl kurarım?</button>
        </Part>
      )}

      <BackupPanel />

      <section className="mt-8" data-testid="about-privacy">
        <h2 className="text-xl font-bold">Gizlilik: kısaca</h2>
        <Card className="mt-2">
          <ul className="grid gap-3 text-[16px] leading-relaxed">
            {PRIVACY_POINTS.map((point, i) => (
              <li key={i} className="flex gap-2" data-testid={`privacy-${i + 1}`}>
                <span aria-hidden="true">✅</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>
      <Part title="Site nerede duruyor?" testId="about-hosting">
        Site GitHub Pages’te yayınlanıyor. Her web sitesinde olduğu gibi GitHub, sayfayı açan cihazın IP adresini görebilir. Yazı tipleri ve sesler
        sitenin kendi dosyalarıdır; başka bir siteye istek gitmez.
      </Part>
      <Part title="Verilerimi nasıl silerim?" testId="about-delete">
        Sayfanın altındaki “Bu cihazdaki verilerimi sil” bağlantısı, Dil Köprüsü’nün bu cihazdaki bütün kayıtlarını siler. Başka sitelerin verilerine dokunmaz.
      </Part>
      <Part title="Ebeveynler ve öğretmenler için" testId="about-parents">
        Uygulama 12 yaş ve üzeri için hazırlandı. Kimseyle sohbet edilmez, yabancılarla iletişim yoktur, satın alma yoktur.
      </Part>

      <Button className="mt-6 w-full sm:w-auto" testId="button-about-back" onClick={onBack}>← {backLabel}</Button>
    </article>
  );
}
