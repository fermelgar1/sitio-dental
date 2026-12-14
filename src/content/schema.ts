/**
 * Contrato del contenido (fuente de verdad). Cada idioma en `content/{locale}.json`
 * debe cumplir este esquema; se valida en build (ver `index.ts`) y el CMS lo
 * consume (vía `content/schema.json`, `npm run content:schema`) para generar formularios.
 */
import { z } from "zod";
import { image } from "./image.ts";

/** Texto obligatorio (no vacío). */
const text = (title: string, description?: string, widget: "input" | "textarea" = "input") =>
  z.string().trim().min(1).meta({ title, widget, ...(description && { description }) });

/** Texto largo: el CMS lo muestra como textarea. */
const longText = (title: string, description?: string) => text(title, description, "textarea");

const list = <T extends z.ZodType = z.ZodString>(title: string, item: T = text("Elemento") as unknown as T) =>
  z.array(item).min(1).meta({ title });

export const faqSchema = z
  .object({
    question: text("Pregunta"),
    answer: longText("Respuesta"),
  })
  .meta({ title: "Pregunta frecuente" });

/** Iconos disponibles para servicios (ver `components/Icon.tsx`). */
export const serviceIcons = ["sparkles", "smile", "tooth", "sun", "shield-check", "heart"] as const;

export const serviceSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9-]+$/)
      .meta({ title: "ID", description: "Slug estable (kebab-case); @id en JSON-LD." }),
    name: text("Nombre"),
    description: text("Descripción (una línea)"),
    price: text("Precio desde", 'Solo el monto, p. ej. "$500". "TODO" = se muestra "$___" y no va al JSON-LD.'),
    icon: z.enum(serviceIcons).meta({ title: "Icono" }),
    featured: z.boolean().optional().meta({ title: "Destacado", description: "La especialidad del consultorio." }),
  })
  .meta({ title: "Servicio" });

export const doctorContentSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9-]+$/)
      .meta({ title: "ID", description: "Debe coincidir con un doctor de site.config.ts (nombre, cédula, IG, WhatsApp)." }),
    role: text("Especialidad / rol"),
    bio: longText("Descripción breve"),
    credentials: list("Credenciales"),
    photo: image("Foto", "Opcional. Retrato; si falta se muestran sus iniciales.").optional(),
  })
  .meta({ title: "Doctor" });

export const reviewSchema = z
  .object({
    author: text("Autor"),
    text: longText("Reseña", '"TODO" = placeholder, no se publica en JSON-LD/llms.'),
    rating: z.number().int().min(1).max(5).meta({ title: "Estrellas" }),
  })
  .meta({ title: "Reseña" });

export const siteContentSchema = z
  .object({
    meta: z
      .object({
        title: text("Título SEO"),
        description: longText("Meta descripción"),
        tagline: longText("Tagline", "Propuesta de valor en una oración (llms.txt)."),
        ogImage: image("Imagen para redes (og:image)", "Opcional. Ideal 1200×630; si falta se usa la imagen por defecto del sitio.").optional(),
      })
      .meta({ title: "Metadatos" }),
    nav: z
      .object({
        services: text("Servicios"),
        doctors: text("Doctores"),
        receptionist: text("Recepcionista virtual"),
        reviews: text("Opiniones"),
        faq: text("Preguntas"),
        contact: text("Contacto"),
        book: text("Botón agendar"),
        whatsapp: text("Etiqueta WhatsApp (barra superior)"),
        menu: text("Menú (móvil)"),
        skipToContent: text("Saltar al contenido"),
        switchLanguage: text("Cambiar idioma"),
        mainLabel: text("Nombre accesible del menú principal"),
      })
      .meta({ title: "Navegación" }),
    hero: z
      .object({
        eyebrow: text("Antetítulo"),
        title: text("Título (h1)"),
        subtitle: longText("Subtítulo"),
        whatsappCta: text("CTA WhatsApp"),
        voiceCta: text("CTA recepcionista"),
        ratingLabel: text("Confianza: rating", "Placeholders: {rating}, {count}."),
        specialty: text("Confianza: especialidad"),
        doctorsLabel: text("Confianza: doctores"),
        receptionistTitle: text("Tarjeta recepcionista: título"),
        receptionistBody: longText("Tarjeta recepcionista: texto"),
        receptionistStatus: text("Tarjeta recepcionista: estado"),
        receptionistCta: text("Tarjeta recepcionista: botón"),
      })
      .meta({ title: "Hero" }),
    services: z
      .object({
        title: text("Título"),
        intro: longText("Intro"),
        fromLabel: text('Prefijo de precio ("desde")'),
        featuredLabel: text("Etiqueta de destacado"),
        items: list("Servicios", serviceSchema),
      })
      .meta({ title: "Servicios" }),
    doctors: z
      .object({
        title: text("Título"),
        intro: longText("Intro"),
        licenseLabel: text("Etiqueta cédula"),
        instagramCta: text("Botón Instagram"),
        whatsappCta: text("Botón WhatsApp"),
        items: list("Doctores", doctorContentSchema),
      })
      .meta({ title: "Doctores" }),
    receptionist: z
      .object({
        eyebrow: text("Antetítulo"),
        title: text("Título"),
        intro: longText("Intro"),
        points: list("Puntos"),
        cta: text("Botón hablar"),
        note: longText("Nota", "Aviso bajo el botón (p. ej. permiso de micrófono)."),
      })
      .meta({ title: "Recepcionista virtual" }),
    reviews: z
      .object({
        title: text("Título"),
        intro: longText("Intro"),
        summary: text("Resumen", "Placeholders: {rating}, {count}."),
        seeAll: text("Ver en Google"),
        starsLabel: text("Texto accesible de estrellas", "Placeholder: {rating}."),
        items: list("Reseñas", reviewSchema),
      })
      .meta({ title: "Opiniones" }),
    faq: z
      .object({
        title: text("Título"),
        items: list("Preguntas", faqSchema),
      })
      .meta({ title: "Preguntas frecuentes" }),
    contact: z
      .object({
        title: text("Título"),
        intro: longText("Intro"),
        addressLabel: text("Etiqueta dirección"),
        hoursLabel: text("Etiqueta horario"),
        closed: text("Cerrado"),
        through: text('Conector de rango de días ("a")'),
        whatsappLabel: text("Etiqueta WhatsApp"),
        instagramLabel: text("Etiqueta Instagram"),
        cta: text("Botón agendar"),
        mapCta: text("Abrir mapa"),
      })
      .meta({ title: "Contacto / Visítanos" }),
    footer: z
      .object({
        rights: text("Derechos"),
        responsible: text("Responsable sanitario", "Antecede al nombre del doctor responsable."),
        licenseLabel: text("Etiqueta cédula"),
        cofeprisLabel: text("Etiqueta COFEPRIS"),
        privacy: text("Aviso de privacidad"),
        blog: text("Enlace al blog"),
      })
      .meta({ title: "Pie de página" }),
    blog: z
      .object({
        metaTitle: text("Título SEO"),
        metaDescription: longText("Meta descripción"),
        eyebrow: text("Antetítulo"),
        title: text("Título"),
        intro: longText("Intro"),
        readMore: text("Leer más"),
        published: text("Publicado"),
        updated: text("Actualizado"),
        backToBlog: text("Volver al blog"),
        empty: text("Sin entradas"),
      })
      .meta({ title: "Blog", description: "Textos del índice /blog y de cada entrada (los artículos están en content/blog/)." }),
    brandManual: z
      .object({
        metaTitle: text("Título SEO"),
        metaDescription: longText("Meta descripción"),
        title: text("Título"),
        intro: longText("Intro"),
        backHome: text("Volver al inicio"),
        logo: z.object({
          title: text("Título"),
          intro: longText("Intro"),
          full: text("Logo completo"),
          mark: text("Símbolo"),
          mono: text("Monocromo"),
        }).meta({ title: "Logo" }),
        clearSpace: z.object({
          title: text("Título"),
          text: longText("Texto"),
          minSize: text("Tamaño mínimo"),
        }).meta({ title: "Área de respeto" }),
        usage: z.object({
          title: text("Título"),
          dosTitle: text("Título sí"),
          dos: list("Sí"),
          dontsTitle: text("Título no"),
          donts: list("No"),
        }).meta({ title: "Uso" }),
        colors: z.object({ title: text("Título"), intro: longText("Intro") }).meta({ title: "Colores" }),
        type: z.object({
          title: text("Título"),
          display: text("Display"),
          body: text("Cuerpo"),
          sample: text("Muestra"),
        }).meta({ title: "Tipografía" }),
        icons: z.object({ title: text("Título"), text: longText("Texto") }).meta({ title: "Iconos" }),
        downloads: z.object({ title: text("Título"), intro: longText("Intro") }).meta({ title: "Descargas" }),
      })
      .meta({ title: "Manual de marca", description: "/[lang]/marca (noindex)." }),
  })
  .strict()
  .meta({ title: "Contenido del sitio" });

export type SiteContent = z.infer<typeof siteContentSchema>;
export type Faq = z.infer<typeof faqSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type DoctorContent = z.infer<typeof doctorContentSchema>;
export type Review = z.infer<typeof reviewSchema>;
