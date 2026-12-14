/**
 * Generadores de datos estructurados Schema.org (JSON-LD).
 *
 * Consultorio: Dentist (con doctores como `employee` Person) + WebSite + FAQPage + Blog/BlogPosting.
 * Los textos pendientes (`TODO`) no se publican aquí: ver `isPending` en `src/lib/clinic.ts`.
 */

import type { Faq, SiteContent } from "@/content";
import type { BlogPost } from "@/content/blog";
import { cmsOgImage, getMedia } from "@/lib/media";
import { doctorsWithContent, isPending, resolvedFaqs } from "@/lib/clinic";
import {
  absoluteUrl,
  instagramUrl,
  localeTags,
  localizedUrl,
  mapsHref,
  postUrl,
  routeUrl,
  siteConfig,
  type Locale,
} from "./site.config";

type JsonLd = Record<string, unknown>;

/** Tipo(s) Schema.org del negocio. */
export const businessType: string | string[] = "Dentist";

const ids = {
  business: absoluteUrl("/#business"),
  website: absoluteUrl("/#website"),
  doctor: (id: string) => absoluteUrl(`/#doctor-${id}`),
};

function sameAs() {
  return Object.values(siteConfig.social).filter(Boolean);
}

/** "$1,200" → 1200; null si no es un monto. */
function parsePrice(price: string) {
  if (isPending(price)) return null;
  // Solo el primer monto ("$500 - $800" → 500); comas como separador de miles.
  const match = price.match(/\d[\d,]*(\.\d+)?/);
  const n = match ? Number(match[0].replace(/,/g, "")) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

function buildDoctors(content: SiteContent): JsonLd[] {
  return doctorsWithContent(content).map((doctor) => ({
    "@type": "Person",
    "@id": ids.doctor(doctor.id),
    name: doctor.name,
    jobTitle: doctor.role,
    description: doctor.bio,
    ...(doctor.photo && { image: absoluteUrl(getMedia(doctor.photo.src).src) }),
    ...(doctor.license && {
      hasCredential: {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "Cédula Profesional",
        identifier: doctor.license,
      },
    }),
    worksFor: { "@id": ids.business },
    ...(doctor.instagram && { sameAs: [instagramUrl(doctor.instagram)] }),
  }));
}

function buildBusiness(locale: Locale, content: SiteContent): JsonLd {
  const { location, contact, rating, openingHours } = siteConfig;
  return {
    "@type": businessType,
    "@id": ids.business,
    name: siteConfig.name,
    description: content.meta.description,
    url: localizedUrl(locale),
    image: absoluteUrl(siteConfig.ogImage[locale]),
    telephone: `+${contact.phone}`,
    hasMap: mapsHref(),
    address: {
      "@type": "PostalAddress",
      streetAddress: `${location.street}, ${location.neighborhood}`,
      postalCode: location.postalCode,
      addressLocality: location.city,
      addressRegion: location.region,
      addressCountry: location.countryCode,
    },
    ...(location.geo && {
      geo: { "@type": "GeoCoordinates", latitude: location.geo.latitude, longitude: location.geo.longitude },
    }),
    openingHoursSpecification: openingHours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days.map((d) => `https://schema.org/${d}`),
      opens: h.opens,
      closes: h.closes,
    })),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: rating.value,
      reviewCount: rating.count,
      bestRating: 5,
      worstRating: 1,
    },
    medicalSpecialty: "https://schema.org/Dentistry",
    areaServed: siteConfig.areaServed.map((name) => ({ "@type": "Place", name })),
    availableLanguage: ["es", "en"],
    employee: siteConfig.doctors.map((d) => ({ "@id": ids.doctor(d.id) })),
    sameAs: sameAs(),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: content.services.title,
      itemListElement: content.services.items.map((service, index) => {
        const price = parsePrice(service.price);
        return {
          "@type": "Offer",
          position: index + 1,
          itemOffered: {
            "@type": "Service",
            "@id": absoluteUrl(`/#service-${service.id}`),
            name: service.name,
            description: service.description,
            provider: { "@id": ids.business },
          },
          ...(price && {
            priceSpecification: { "@type": "PriceSpecification", minPrice: price, priceCurrency: "MXN" },
          }),
        };
      }),
    },
  };
}

function buildWebSite(locale: Locale, content: SiteContent): JsonLd {
  return {
    "@type": "WebSite",
    "@id": ids.website,
    url: siteConfig.url,
    name: siteConfig.name,
    description: content.meta.tagline,
    inLanguage: localeTags[locale].hreflang,
    publisher: { "@id": ids.business },
  };
}

/** Entidades comunes a todas las páginas. */
function baseGraph(locale: Locale, content: SiteContent) {
  return [buildWebSite(locale, content), buildBusiness(locale, content), ...buildDoctors(content)];
}

export function buildFaqPage(faqs: Faq[], locale: Locale, pageUrl: string): JsonLd {
  return {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    inLanguage: localeTags[locale].hreflang,
    mainEntity: faqs.filter((faq) => !isPending(faq.answer)).map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

/** Grafo completo para la página de inicio. */
export function buildHomeGraph(locale: Locale, content: SiteContent): JsonLd {
  const pageUrl = localizedUrl(locale);
  return {
    "@context": "https://schema.org",
    "@graph": [...baseGraph(locale, content), buildFaqPage(resolvedFaqs(locale, content), locale, pageUrl)],
  };
}

const blogId = (locale: Locale) => `${routeUrl("blog", locale)}#blog`;

/** Grafo del índice /blog: Blog con sus BlogPosting resumidos. */
export function buildBlogGraph(locale: Locale, content: SiteContent, posts: BlogPost[]): JsonLd {
  const pageUrl = routeUrl("blog", locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": blogId(locale),
        url: pageUrl,
        name: content.blog.metaTitle,
        description: content.blog.metaDescription,
        inLanguage: localeTags[locale].hreflang,
        isPartOf: { "@id": ids.website },
        author: { "@id": ids.business },
        publisher: { "@id": ids.business },
        blogPost: posts.map((post) => ({
          "@type": "BlogPosting",
          "@id": `${postUrl(locale, post.slug)}#article`,
          url: postUrl(locale, post.slug),
          headline: post.title,
          datePublished: post.date,
          dateModified: post.updated ?? post.date,
        })),
      },
      ...baseGraph(locale, content),
    ],
  };
}

/** Grafo de una entrada: BlogPosting (autor = Person, editor = negocio) dentro del Blog. */
export function buildPostGraph(locale: Locale, content: SiteContent, post: BlogPost): JsonLd {
  const url = postUrl(locale, post.slug);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        url,
        mainEntityOfPage: url,
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        inLanguage: localeTags[locale].hreflang,
        image: post.image ? cmsOgImage(post.image).url : absoluteUrl(siteConfig.ogImage[locale]),
        ...(post.tags?.length && { keywords: post.tags.join(", ") }),
        author: { "@id": ids.business },
        publisher: { "@id": ids.business },
        isPartOf: { "@id": blogId(locale) },
      },
      ...baseGraph(locale, content),
    ],
  };
}
