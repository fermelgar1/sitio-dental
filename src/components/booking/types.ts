import type { SiteContent } from "@/content/schema";

/** Datos serializables que la página (Server Component) pasa a las islas de agenda. */
export interface BookingProps {
  apiUrl: string;
  turnstileSiteKey: string;
  /** BCP 47 (es-MX / en-US) para `Intl`. */
  localeTag: string;
  /** Idioma corto para Turnstile (es / en). */
  lang: string;
  /** Zona horaria del consultorio: "hoy" se calcula ahí, no en la del navegador. */
  timezone: string;
  /** Días abiertos, 0 = domingo … 6 = sábado. */
  openDays: number[];
  horizonDays: number;
  services: { id: string; name: string }[];
  dentists: { id: string; name: string }[];
  /** `/{lang}/agendar/gestionar/`. */
  managePath: string;
  bookPath: string;
  t: SiteContent["booking"];
}
