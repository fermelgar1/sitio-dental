import type { ReactNode } from "react";
import type { SiteContent } from "@/content";
import { routePath, whatsappHref, type Locale } from "@/config/site.config";
import { bookingCsp } from "@/lib/booking";
import { SiteHeader } from "../SiteHeader";
import { SiteFooter } from "../SiteFooter";
import { Icon } from "../Icon";
import { btnOutline, btnPrimary } from "../ui";

/** Encabezado + alternativas compartidos por `/agendar/` y `/agendar/gestionar/`. */
export function BookingShell({
  locale,
  content,
  title,
  intro,
  children,
}: {
  locale: Locale;
  content: SiteContent;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  const t = content.booking;
  const csp = bookingCsp();
  return (
    <>
      {csp && <meta httpEquiv="Content-Security-Policy" content={csp} />}
      <SiteHeader locale={locale} content={content} current="booking" />
      <main id="contenido" className="flex-1">
        <section aria-labelledby="booking-title" className="border-b border-line bg-surface-raised">
          <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:py-20">
            <p className="text-sm font-medium text-ink-muted">{t.eyebrow}</p>
            <h1 id="booking-title" className="mt-3 font-display text-display font-bold tracking-tight text-balance">
              {title}
            </h1>
            {intro && <p className="mx-auto mt-6 max-w-2xl text-lead text-pretty text-ink-muted">{intro}</p>}
          </div>
        </section>
        <div className="mx-auto max-w-3xl px-5 py-12 sm:py-16">{children}</div>
        <section aria-labelledby="booking-alt" className="mx-auto max-w-3xl px-5 pb-16">
          <h2 id="booking-alt" className="font-display text-lg font-bold text-ink-strong">
            {t.alternativesTitle}
          </h2>
          <p className="mt-2 text-ink-muted">{t.alternativesText}</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <a href={whatsappHref(locale)} target="_blank" rel="noopener" className={btnPrimary}>
              <Icon name="message-circle" />
              {t.whatsappCta}
            </a>
            <a href={`${routePath("home", locale)}#recepcionista`} className={btnOutline}>
              <Icon name="mic" />
              {t.receptionistCta}
            </a>
          </div>
        </section>
      </main>
      <SiteFooter content={content} locale={locale} />
    </>
  );
}

