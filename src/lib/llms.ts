/**
 * Generador de /llms.txt y /llms-full.txt a partir de la configuración y el contenido.
 * Formato: https://llmstxt.org — markdown limpio, sin ruido HTML.
 */

import { getContent } from "@/content";
import { demoteHeadings, getPosts, replaceImageUrls } from "@/content/blog";
import { getMedia } from "@/lib/media";
import { doctorsWithContent, formatRating, hoursText, isPending, resolvedFaqs } from "@/lib/clinic";
import {
  absoluteUrl,
  defaultLocale,
  fullAddress,
  instagramUrl,
  locales,
  mapsHref,
  postUrl,
  routeUrl,
  siteConfig,
  voiceAgentEnabled,
  bookingEnabled,
  type Locale,
} from "@/config/site.config";

function essentials() {
  const content = getContent(defaultLocale);
  const { contact, rating } = siteConfig;
  return [
    `# ${siteConfig.name}`,
    "",
    `> ${content.meta.tagline}`,
    "",
    // llmstxt.org: antes del primer H2 solo texto libre (sin encabezados); los H2 son listas de enlaces.
    "**Información Esencial**",
    "",
    `- Tipo: consultorio dental (dentista)`,
    `- Servicios: ${content.services.items.map((s) => s.name).join(", ")}`,
    `- ${content.hero.specialty}`,
    `- Dirección: ${fullAddress()} (${mapsHref()})`,
    `- Horario: ${hoursText(defaultLocale, content)}`,
    `- Teléfono / WhatsApp: ${contact.phoneDisplay}`,
    `- Agendar cita: ${bookingEnabled ? `en línea ${routeUrl("booking", defaultLocale)}, ` : ""}WhatsApp https://wa.me/${contact.whatsapp}${voiceAgentEnabled ? " o recepcionista virtual de voz en el sitio" : ""}`,
    `- Calificación en Google: ${formatRating(defaultLocale)}/5 (${rating.count} reseñas)`,
    `- Idiomas: ${locales.join(", ")}`,
    "",
    "**Doctores**",
    "",
    ...doctorsWithContent(content).map(
      (d) => `- ${d.name}: ${d.role}. ${d.credentials.join(", ")}${d.license ? `. Céd. Prof. ${d.license}` : ""}. ${d.instagram ? `Instagram: ${instagramUrl(d.instagram)}` : ""}`,
    ),
  ];
}

/** FAQ publicadas (sin las pendientes `TODO`). */
function faqLines(locale: Locale) {
  return resolvedFaqs(locale, getContent(locale))
    .filter((faq) => !isPending(faq.answer))
    .flatMap((faq) => ["", `Q: ${faq.question}`, `A: ${faq.answer}`]);
}

function faqSection(locale = defaultLocale) {
  return ["", "**Preguntas Frecuentes Clave**", ...faqLines(locale)];
}

function links() {
  const lines = ["", "## Enlaces Oficiales"];
  for (const locale of locales) {
    const c = getContent(locale);
    lines.push(`- [Sitio Web (${locale})](${routeUrl("home", locale)}): ${c.meta.title}`);
    lines.push(`- [Blog (${locale})](${routeUrl("blog", locale)}): ${c.blog.metaDescription}`);
    if (bookingEnabled) lines.push(`- [${c.booking.title} (${locale})](${routeUrl("booking", locale)}): ${c.booking.metaDescription}`);
  }
  lines.push(`- [Versión extendida](${absoluteUrl("/llms-full.txt")}): servicios, doctores y FAQ completos en todos los idiomas`);
  return lines;
}

export function buildLlmsTxt() {
  return [...essentials(), ...faqSection(), ...links(), ""].join("\n");
}

export function buildLlmsFullTxt() {
  const lines = [...essentials()];

  for (const locale of locales) {
    const c = getContent(locale);
    lines.push("", `---`, "", `## [${locale}] ${c.meta.title}`, "", c.meta.description);

    lines.push("", `### ${c.services.title}`);
    for (const service of c.services.items) {
      const price = isPending(service.price) ? "" : ` (${c.services.fromLabel} ${service.price})`;
      lines.push(`- ${service.name}${price}: ${service.description}`);
    }

    lines.push("", `### ${c.doctors.title}`);
    for (const d of doctorsWithContent(c)) lines.push(`- ${d.name} — ${d.role}. ${d.bio}`);

    lines.push("", `### ${c.receptionist.title}`, c.receptionist.intro);

    lines.push("", `### ${c.faq.title}`, ...faqLines(locale));

    const posts = getPosts(locale);
    if (posts.length) {
      lines.push("", `### ${c.blog.title}`);
      for (const post of posts) {
        lines.push("", `#### [${post.title}](${postUrl(locale, post.slug)})`, "", `> ${post.description}`, "");
        lines.push(`${c.blog.published}: ${post.date}${post.updated ? ` · ${c.blog.updated}: ${post.updated}` : ""}`);
        // Imágenes con la URL del propio sitio (WebP optimizado), no la del CMS.
        const body = replaceImageUrls(post.body, (url) => absoluteUrl(getMedia(url).src));
        lines.push("", demoteHeadings(body, 3));
      }
    }
  }

  lines.push(...links(), "");
  return lines.join("\n");
}
