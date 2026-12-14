/**
 * Datos derivados del consultorio, compartidos por la página, el JSON-LD y llms.txt:
 * horario legible, plantillas con datos de config y detección de placeholders `TODO`.
 */
import type { SiteContent } from "@/content";
import { fullAddress, localeTags, siteConfig, weekdays, type Doctor, type Locale, type Weekday } from "@/config/site.config";

/** Texto pendiente (placeholder `TODO`): se muestra en la página pero no se publica en JSON-LD/llms. */
export const isPending = (value: string) => /\bTODO\b/.test(value);

/** Reemplaza `{clave}` por su valor. */
export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}

/** Calificación con un decimal según el idioma ("5.0"). */
export function formatRating(locale: Locale) {
  return siteConfig.rating.value.toLocaleString(localeTags[locale].hreflang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

const dayName = (locale: Locale, index: number) =>
  // 2024-01-01 fue lunes; `weekdays` empieza en lunes.
  new Intl.DateTimeFormat(localeTags[locale].hreflang, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + index)));

/** Bloques `[abre, cierra]` de un día, ordenados (vacío = cerrado). */
export function dayBlocks(day: Weekday): [string, string][] {
  return siteConfig.openingHours
    .filter((h) => h.days.includes(day))
    .map((h): [string, string] => [h.opens, h.closes])
    .sort(([a], [b]) => a.localeCompare(b));
}

const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1);

/** Días consecutivos con el mismo horario, con nombres de día tal como los da Intl ("lunes a sábado" / "Monday to Saturday"). */
function hourGroups(locale: Locale, content: SiteContent) {
  const slots = weekdays.map((day) => {
    const blocks = dayBlocks(day);
    return blocks.length ? blocks.map(([opens, closes]) => `${opens}–${closes}`).join(", ") : content.contact.closed;
  });
  const groups: { days: string; hours: string }[] = [];
  let start = 0;
  for (let i = 1; i <= slots.length; i++) {
    if (i < slots.length && slots[i] === slots[start]) continue;
    const from = dayName(locale, start);
    const days = i - 1 === start ? from : `${from} ${content.contact.through} ${dayName(locale, i - 1)}`;
    groups.push({ days, hours: slots[start] });
    start = i;
  }
  return groups;
}

/** Horario por renglón: [{ days: "Lunes a sábado", hours: "10:00–14:00" }, …]. */
export function hoursLines(locale: Locale, content: SiteContent) {
  return hourGroups(locale, content).map(({ days, hours }) => ({ days: capitalize(days), hours }));
}

/** Horario en una línea ("Lunes a sábado 10:00–14:00; domingo cerrado"). */
export function hoursText(locale: Locale, content: SiteContent) {
  const closed = content.contact.closed;
  return hourGroups(locale, content)
    .map(({ days, hours }, i) => `${i ? days : capitalize(days)} ${hours === closed && i ? closed.toLocaleLowerCase() : hours}`)
    .join("; ");
}

/** FAQ con `{phone}`, `{address}` y `{hours}` resueltos desde site.config. */
export function resolvedFaqs(locale: Locale, content: SiteContent) {
  const vars = { phone: siteConfig.contact.phoneDisplay, address: fullAddress(), hours: hoursText(locale, content) };
  return content.faq.items.map((item) => ({ question: item.question, answer: fill(item.answer, vars) }));
}

/** Doctores de config unidos a sus textos; falla el build si falta alguno en content. */
export function doctorsWithContent(content: SiteContent) {
  return siteConfig.doctors.map((doctor: Doctor) => {
    const text = content.doctors.items.find((d) => d.id === doctor.id);
    if (!text) throw new Error(`content.doctors.items no tiene el doctor "${doctor.id}" de site.config.ts`);
    return { ...doctor, ...text };
  });
}

/** Iniciales para el placeholder de foto ("Dr. Gio López" → "GL"). */
export function initials(name: string) {
  return name
    .replace(/^(Dra?|Dr)\.\s*/i, "")
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
