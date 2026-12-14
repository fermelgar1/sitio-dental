import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  title: string;
  intro?: string;
  /** Antetítulo sobre el h2. */
  eyebrow?: string;
  children: ReactNode;
  className?: string;
  /** `dark`: banda azul marino con texto claro. */
  tone?: "light" | "dark";
}

/** <section> semántica con <h2> enlazado por aria-labelledby. */
export function Section({ id, title, intro, eyebrow, children, className = "", tone = "light" }: SectionProps) {
  const headingId = `${id}-title`;
  const dark = tone === "dark";
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`scroll-mt-20 py-20 sm:py-24 ${dark ? "bg-ink-strong text-white" : ""} ${className}`}
    >
      <div className="mx-auto max-w-6xl px-5">
        <header className="mx-auto mb-12 max-w-3xl text-center">
          {eyebrow && (
            <p className={`mb-3 text-sm font-semibold uppercase tracking-wider ${dark ? "text-brand-300" : "text-brand-hover"}`}>
              {eyebrow}
            </p>
          )}
          <h2
            id={headingId}
            className={`font-display text-heading font-extrabold tracking-tight text-balance ${dark ? "text-white" : "text-ink-strong"}`}
          >
            {title}
          </h2>
          {intro && <p className={`mt-4 text-lead text-pretty ${dark ? "text-white/80" : "text-ink-muted"}`}>{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
