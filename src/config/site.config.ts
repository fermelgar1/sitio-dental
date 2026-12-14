/**
 * Configuración central del sitio: doctores, redes, rating, recepcionista virtual y rutas.
 * Nombre, dirección, teléfono, WhatsApp, zona horaria y horario se editan en el CMS
 * (`content/clinic.json`, validado con `clinicSchema`); los textos visibles, en `content/{es,en}.json`.
 *
 * Los valores marcados con TODO son placeholders a reemplazar antes de producción.
 */

import type { Clinic } from "@/content/schema";
import clinicJson from "../../content/clinic.json";

/** Datos del consultorio editables en el CMS (se validan con zod en `src/content/index.ts` y en prebuild). */
const clinic = clinicJson as Clinic;

export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

/** Etiquetas BCP 47 para hreflang / og:locale. */
export const localeTags: Record<Locale, { hreflang: string; og: string; label: string }> = {
  es: { hreflang: "es-MX", og: "es_MX", label: "Español" },
  en: { hreflang: "en-US", og: "en_US", label: "English" },
};

/**
 * ID del agente de ElevenLabs (recepcionista virtual). Es público: nunca poner aquí una API key.
 * Mientras sea el placeholder, el widget no se carga y los botones de voz llevan a WhatsApp.
 */
export const ELEVENLABS_AGENT_ID = "agent_8001m991ge2rfpgbeayyxt1nhaxd"; // "Recepcionista Dental (demo)"
export const voiceAgentEnabled = !/^TU_/.test(ELEVENLABS_AGENT_ID);

/**
 * Agenda en línea (`/[lang]/agendar/`): API pública de citas del backend
 * (`fermelgar1/elevenlabs-voice-agent`, router `/public/v1`) + Cloudflare Turnstile.
 * Ambos valores son públicos (el secreto de Turnstile vive solo en el backend).
 * Mientras falte alguno, la página muestra WhatsApp/recepcionista y los CTA "Agendar cita" van a WhatsApp.
 */
export const booking = {
  /** URL base sin barra final, p. ej. https://api.ejemplo.com/public/v1. TODO: URL del backend desplegado. */
  apiUrl: (process.env.NEXT_PUBLIC_BOOKING_API_URL || "").replace(/\/$/, ""),
  /** Site key de Turnstile. TODO: crearla en Cloudflare para el dominio del sitio. */
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "",
};
if (booking.apiUrl && !/^https?:\/\//.test(booking.apiUrl))
  throw new Error(`NEXT_PUBLIC_BOOKING_API_URL debe ser una URL absoluta (https://…): "${booking.apiUrl}"`);
export const bookingEnabled = Boolean(booking.apiUrl && booking.turnstileSiteKey);

export { weekdays, type Weekday } from "@/content/schema";

export interface Doctor {
  /** Slug estable; enlaza con `doctors.items[].id` en content. */
  id: string;
  name: string;
  /** Cédula profesional (vacío = no se muestra). */
  license: string;
  /** Aviso/permiso de publicidad COFEPRIS (vacío = no se muestra). */
  cofepris: string;
  /** Usuario de Instagram sin @. */
  instagram: string;
  /** WhatsApp propio (URL completa); vacío = el WhatsApp general del consultorio. */
  whatsappUrl: string;
}

export interface Route {
  path: Record<Locale, string>;
  priority: number;
  changeFrequency: "monthly" | "weekly" | "yearly";
}

export const siteConfig = {
  /** URL pública sin barra final. Se puede sobreescribir con NEXT_PUBLIC_SITE_URL. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://example.com").replace(/\/$/, ""), // TODO: dominio real del consultorio

  name: clinic.name,
  /** Nombre corto (header en móvil). */
  shortName: clinic.shortName,
  /** Zona horaria IANA del consultorio (agenda de la recepcionista). */
  timezone: clinic.timezone,

  /** Imagen para redes (Open Graph/Twitter), 1200x630 por idioma. TODO: regenerar con `npm run brand` para el consultorio. */
  ogImage: { es: "/og-image.png", en: "/og-image-en.png" } as Record<Locale, string>,

  contact: {
    /** Número internacional sin "+", espacios ni guiones (formato wa.me / tel:). */
    phone: clinic.phone,
    phoneDisplay: clinic.phoneDisplay,
    whatsapp: clinic.whatsapp,
    whatsappMessage: {
      es: "Hola, quiero agendar una cita",
      en: "Hi, I'd like to book an appointment",
    },
  },

  location: {
    ...clinic.address,
    /** Coordenadas exactas del consultorio. TODO: tomarlas de Google Maps; null = se omiten del JSON-LD. */
    geo: null as { latitude: number; longitude: number } | null,
    /** Enlace a la ficha de Google Maps. TODO: URL de la ficha; vacío = búsqueda por dirección. */
    mapsUrl: "" as string,
  },

  /** Horario (CMS): días no listados = cerrado. */
  openingHours: clinic.openingHours,

  /** Calificación pública en Google. */
  rating: {
    value: 5.0,
    count: 7,
    /** TODO: enlace a las reseñas de Google; vacío = no se muestra el enlace. */
    url: "" as string,
  },

  doctors: [
    {
      id: "gio-lopez",
      name: "Dr. Gio López",
      license: "13540129",
      cofepris: "2414032002A00003",
      instagram: "giovanny_lopez_odontologia",
      whatsappUrl: "",
    },
    {
      id: "adriana-melgar",
      name: "Dra. Adriana Melgar",
      license: "", // TODO: cédula profesional (si se quiere mostrar)
      cofepris: "",
      instagram: "dra.adri_melgar",
      whatsappUrl: "https://wa.me/message/3WQFT7BCEO7CN1",
    },
  ] satisfies Doctor[] as Doctor[],

  /** Responsable de la publicidad en salud (cédula y COFEPRIS en el footer). */
  responsibleDoctorId: "gio-lopez",

  /** Aviso de privacidad. TODO: URL del aviso; vacío = se muestra el texto sin enlace. */
  privacyUrl: "" as string,

  /** Zonas de cobertura (areaServed). */
  areaServed: ["Arandas", "Los Altos de Jalisco"],

  social: {
    instagram: "https://www.instagram.com/giovanny_lopez_odontologia/",
    facebook: "", // TODO
    google: "", // TODO: ficha de Google Business Profile
  },

  /**
   * Rutas indexables con slug por idioma (sin prefijo de idioma).
   * Alimenta sitemap.xml, hreflang y llms.txt.
   */
  routes: {
    home: { path: { es: "", en: "" }, priority: 1, changeFrequency: "monthly" },
    /** Índice del blog; las entradas (`blog/{slug}`) salen de `content/blog/` (ver `src/content/blog.ts`). */
    blog: { path: { es: "blog", en: "blog" }, priority: 0.5, changeFrequency: "weekly" },
    /** Agenda en línea (la gestión `agendar/gestionar/` es noindex y no va aquí). */
    booking: { path: { es: "agendar", en: "agendar" }, priority: 0.8, changeFrequency: "monthly" },
  } satisfies Record<string, Route>,
} as const;

export type SiteConfig = typeof siteConfig;

/** Enlace de WhatsApp general con el mensaje de agendar cita. */
export function whatsappHref(locale: Locale) {
  const { whatsapp, whatsappMessage } = siteConfig.contact;
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(whatsappMessage[locale])}`;
}

/**
 * Destino de los CTA "Agendar cita": la agenda en línea si está configurada; si no, WhatsApp
 * (en pestaña nueva). Se usa como `<a {...bookLinkProps(locale)}>`.
 */
export function bookLinkProps(locale: Locale) {
  return bookingEnabled
    ? { href: routePath("booking", locale) }
    : { href: whatsappHref(locale), target: "_blank", rel: "noopener" };
}

/** WhatsApp de un doctor (el suyo o el general). */
export function doctorWhatsappHref(doctor: Doctor, locale: Locale) {
  return doctor.whatsappUrl || whatsappHref(locale);
}

export const instagramUrl = (user: string) => `https://www.instagram.com/${user}/`;

/** Dirección en una línea. */
export function fullAddress() {
  const l = siteConfig.location;
  return `${l.street}, ${l.neighborhood}, ${l.postalCode} ${l.city}, ${l.region}`;
}

/** Ficha de Google Maps o, si no hay, búsqueda por nombre + dirección. */
export function mapsHref() {
  return (
    siteConfig.location.mapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${siteConfig.name}, ${fullAddress()}`)}`
  );
}

export function responsibleDoctor() {
  return siteConfig.doctors.find((d) => d.id === siteConfig.responsibleDoctorId);
}

export function absoluteUrl(path = "") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${clean === "/" ? "/" : clean}`;
}

/** URL canónica de una ruta localizada (con barra final por `trailingSlash`). */
export function localizedUrl(locale: Locale, path = "") {
  const p = path.replace(/^\/|\/$/g, "");
  return absoluteUrl(`/${locale}/${p ? `${p}/` : ""}`);
}

export type RouteId = keyof typeof siteConfig.routes;

/** Ruta relativa (`/es/sobre-mi/`) de una ruta registrada, para enlaces internos. */
export function routePath(id: RouteId, locale: Locale) {
  const slug = siteConfig.routes[id].path[locale];
  return `/${locale}/${slug ? `${slug}/` : ""}`;
}

/** URL canónica de una ruta registrada en `siteConfig.routes`. */
export function routeUrl(id: RouteId, locale: Locale) {
  return localizedUrl(locale, siteConfig.routes[id].path[locale]);
}

/** Mapa hreflang → URL (incluye x-default) para metadata y sitemap. */
export function routeAlternates(id: RouteId) {
  return {
    ...Object.fromEntries(locales.map((l) => [localeTags[l].hreflang, routeUrl(id, l)])),
    "x-default": routeUrl(id, defaultLocale),
  };
}

/** Ruta relativa de una entrada del blog (`/es/blog/{slug}/`). */
export function postPath(locale: Locale, slug: string) {
  return `${routePath("blog", locale)}${slug}/`;
}

/** URL canónica de una entrada del blog. */
export function postUrl(locale: Locale, slug: string) {
  return localizedUrl(locale, `${siteConfig.routes.blog.path[locale]}/${slug}`);
}

/** hreflang → URL de las traducciones existentes de una entrada (x-default: idioma por defecto o el primero). */
export function postAlternates(slug: string, available: readonly Locale[]) {
  const fallback = available.includes(defaultLocale) ? defaultLocale : available[0];
  return {
    ...Object.fromEntries(available.map((l) => [localeTags[l].hreflang, postUrl(l, slug)])),
    ...(fallback && { "x-default": postUrl(fallback, slug) }),
  };
}
