import { locales, type Locale } from "@/config/site.config";
import { z } from "zod";
import en from "../../content/en.json";
import es from "../../content/es.json";
import { siteContentSchema, type SiteContent } from "./schema";

/** Valida cada JSON al cargar el módulo: si no cumple el esquema, el build falla. */
function parse(locale: Locale, data: unknown): SiteContent {
  const result = siteContentSchema.safeParse(data);
  if (!result.success) {
    throw new Error(`content/${locale}.json no cumple el esquema:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

const raw: Record<Locale, unknown> = { es, en };
const content = Object.fromEntries(locales.map((l) => [l, parse(l, raw[l])])) as Record<Locale, SiteContent>;

export function hasLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getContent(locale: Locale): SiteContent {
  return content[locale];
}

export { siteContentSchema } from "./schema";
export type { SiteContent, Faq, Service, DoctorContent, Review } from "./schema";
