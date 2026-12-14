import type { SiteContent } from "@/content";
import { booking, localeTags, routePath, siteConfig, weekdays, type Locale } from "@/config/site.config";
import type { BookingProps } from "@/components/booking/types";
import { doctorsWithContent } from "@/lib/clinic";

/** Props serializables de las islas de agenda (solo servicios `bookable`). */
export function bookingProps(locale: Locale, content: SiteContent): BookingProps {
  const open = new Set(siteConfig.openingHours.flatMap((h) => h.days));
  const bookPath = routePath("booking", locale);
  return {
    apiUrl: booking.apiUrl,
    turnstileSiteKey: booking.turnstileSiteKey,
    localeTag: localeTags[locale].hreflang,
    lang: locale,
    timezone: siteConfig.timezone,
    // weekdays empieza en lunes; getUTCDay() usa 0 = domingo.
    openDays: weekdays.flatMap((d, i) => (open.has(d) ? [(i + 1) % 7] : [])),
    horizonDays: content.assistant.bookingHorizonDays,
    services: content.services.items.filter((s) => s.bookable).map(({ id, name }) => ({ id, name })),
    dentists: doctorsWithContent(content).map(({ id, name }) => ({ id, name })),
    managePath: `${bookPath}gestionar/`,
    bookPath,
    t: content.booking,
  };
}

/**
 * CSP de las páginas de agenda (meta http-equiv; Cloudflare `_headers` no conoce la URL de la API).
 * Solo en producción: en dev Next usa eval y websockets de HMR.
 */
export function bookingCsp() {
  if (process.env.NODE_ENV !== "production") return null;
  const turnstile = "https://challenges.cloudflare.com";
  const api = booking.apiUrl ? new URL(booking.apiUrl).origin : "";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' ${turnstile}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' ${api}`.trim(),
    `frame-src ${turnstile}`,
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}
