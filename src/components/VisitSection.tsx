import type { SiteContent } from "@/content";
import { fullAddress, mapsHref, siteConfig, whatsappHref, type Locale } from "@/config/site.config";
import { hoursLines } from "@/lib/clinic";
import { Icon, type IconName } from "./Icon";
import { Section } from "./Section";
import { btnBook, card } from "./ui";

function Row({ icon, label, children }: { icon: IconName; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-hover">
        <Icon name={icon} className="size-5" />
      </span>
      <div>
        <dt className="text-sm font-semibold text-ink-muted">{label}</dt>
        <dd className="mt-0.5 text-ink">{children}</dd>
      </div>
    </div>
  );
}

/** Contacto / Visítanos. El mapa es una fachada estática (enlace a Google Maps): cero iframes ni cookies de terceros. */
export function VisitSection({ locale, content }: { locale: Locale; content: SiteContent }) {
  const { contact } = content;
  const instagram = siteConfig.social.instagram;
  const linkClass = "font-semibold text-brand-hover underline-offset-4 hover:underline";
  return (
    <Section id="contacto" title={contact.title} intro={contact.intro}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${card} flex flex-col p-8`}>
          <dl className="flex flex-1 flex-col gap-6">
            <Row icon="map-pin" label={contact.addressLabel}>
              <address className="not-italic">{fullAddress()}</address>
            </Row>
            <Row icon="clock" label={contact.hoursLabel}>
              <ul>
                {hoursLines(locale, content).map((line) => (
                  <li key={line.days}>
                    {line.days}: <span className="font-semibold">{line.hours}</span>
                  </li>
                ))}
              </ul>
            </Row>
            <Row icon="message-circle" label={contact.whatsappLabel}>
              <a href={whatsappHref(locale)} target="_blank" rel="noopener" className={linkClass}>
                {siteConfig.contact.phoneDisplay}
              </a>
            </Row>
            {instagram && (
              <Row icon="instagram" label={contact.instagramLabel}>
                <a href={instagram} target="_blank" rel="noopener" className={linkClass}>
                  @{instagram.replace(/\/$/, "").split("/").pop()}
                </a>
              </Row>
            )}
          </dl>
          <a href={whatsappHref(locale)} target="_blank" rel="noopener" className={`${btnBook} mt-8 self-start`}>
            <Icon name="calendar" />
            {contact.cta}
          </a>
        </div>

        <a
          href={mapsHref()}
          target="_blank"
          rel="noopener"
          className={`${card} lift group relative flex min-h-72 flex-col items-center justify-center overflow-hidden p-8 text-center`}
        >
          {/* Fondo de "mapa" decorativo en CSS. */}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-brand-50 [background-image:linear-gradient(var(--color-line)_1px,transparent_1px),linear-gradient(90deg,var(--color-line)_1px,transparent_1px)] [background-size:32px_32px]"
          />
          <span className="relative flex size-14 items-center justify-center rounded-full bg-brand text-brand-ink shadow-soft">
            <Icon name="map-pin" className="size-7" />
          </span>
          <span className="relative mt-4 max-w-xs font-semibold text-ink-strong">{fullAddress()}</span>
          <span className="relative mt-4 inline-flex items-center gap-1.5 rounded-full bg-card px-4 py-2 font-semibold text-brand-hover shadow-soft">
            {contact.mapCta}
            <Icon name="arrow-right" />
          </span>
        </a>
      </div>
    </Section>
  );
}
