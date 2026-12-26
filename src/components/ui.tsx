// Small shared building blocks in the D1 look (Lacivert ve Hardal).
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { MentiArt, type MentiPose } from './menti';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { testId: string; kind?: 'cta' | 'main' | 'ghost' };

const KIND = {
  cta: 'bg-[var(--cta)] text-[var(--ink)] hover:bg-[var(--cta-dark)]',
  main: 'bg-[var(--main)] text-white hover:bg-[var(--main-dark)]',
  ghost: 'border-[1.5px] border-[var(--line)] bg-[var(--card)] text-[var(--main)] hover:border-[var(--main)]',
};

export function Button({ testId, kind = 'ghost', className = '', type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] px-5 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--main)] disabled:cursor-not-allowed disabled:opacity-60 ${KIND[kind]} ${className}`}
      data-testid={testId}
      {...rest}
    />
  );
}

export function Card({ children, className = '', testId }: { children: ReactNode; className?: string; testId?: string }) {
  return (
    <div className={`rounded-[14px] border border-[var(--line)] bg-[var(--card)] p-4 ${className}`} data-testid={testId}>
      {children}
    </div>
  );
}

/** The navy block with Menti and a title. */
export function Hero({ pose, title, text, testId = 'hero', heading = 'h1' }: {
  pose: MentiPose;
  title: ReactNode;
  text?: ReactNode;
  testId?: string;
  /** D7b: 'h2' when the page already has its own main heading. */
  heading?: 'h1' | 'h2';
}) {
  const Heading = heading;
  return (
    <section className="flex items-center gap-4 rounded-[18px] bg-[var(--main)] p-5 text-white" data-testid={testId}>
      <div className="menti-figure w-24 shrink-0 sm:w-32" data-testid="menti" data-pose={pose}>
        <MentiArt pose={pose} title="Menti, Dil Köprüsü’nün maskotu" />
      </div>
      <div className="min-w-0">
        <Heading className="text-2xl font-bold leading-tight sm:text-3xl">{title}</Heading>
        {text && <p className="mt-2 text-[15px] leading-relaxed text-[var(--hero-muted)]">{text}</p>}
      </div>
    </section>
  );
}

/** Stage E5 (teacher's choice A): the "← Hikâyeler" button at the top left of every inner page, where the eye looks for "back". */
export function BackLink({ onClick, testId, children }: { onClick: () => void; testId: string; children: ReactNode }) {
  return (
    <button
      type="button"
      className="mb-3 inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border-2 border-[var(--line)] bg-[var(--card)] py-1 pl-3 pr-4 text-left text-[15px] font-semibold text-[var(--main)] hover:bg-[var(--soft)]"
      onClick={onClick}
      data-testid={testId}
    >
      <span aria-hidden="true" className="text-xl leading-none">←</span>
      <span>{children}</span>
    </button>
  );
}
