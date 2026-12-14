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
    durationMinutes: z
      .number()
      .int()
      .positive()
      .default(30)
      .meta({ title: "Duración de la cita (min)", description: "Múltiplo del intervalo de agenda de la recepcionista." }),
    bookable: z.boolean().default(true).meta({ title: "Agendable", description: "La recepcionista virtual puede agendarlo." }),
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

/** Datos del agente de voz (`/clinic.json`). */
export const assistantSchema = z
  .object({
    assistantName: text("Nombre del asistente", 'Con el que se presenta (p. ej. "la recepcionista virtual").'),
    greeting: longText("Saludo", "Primera frase de la llamada. Placeholders: {clinic}, {name}."),
    slotStepMinutes: z.number().int().positive().default(30).meta({ title: "Intervalo de agenda (min)" }),
    minNoticeMinutes: z.number().int().min(0).default(120).meta({ title: "Anticipación mínima (min)" }),
    bookingHorizonDays: z.number().int().positive().default(30).meta({ title: "Agenda hasta (días)" }),
    policies: z
      .array(longText("Política"))
      .default([])
      .meta({ title: "Políticas", description: "Textos cortos que el agente puede decir: cancelación, pagos, seguros, estacionamiento…" }),
  })
  .meta({ title: "Recepcionista virtual · datos del agente" });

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
    assistant: assistantSchema,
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
    booking: z
      .object({
        metaTitle: text("Título SEO"),
        metaDescription: longText("Meta descripción"),
        eyebrow: text("Antetítulo"),
        title: text("Título (h1)"),
        intro: longText("Intro"),
        unavailable: longText("Agenda en línea no disponible", "Se muestra si la API de citas no está configurada."),
        serviceLabel: text("Paso: servicio"),
        dentistLabel: text("Paso: dentista"),
        anyDentist: text("Cualquier dentista"),
        dayLabel: text("Paso: día"),
        slotLabel: text("Paso: horario"),
        contactLabel: text("Paso: tus datos"),
        nameLabel: text("Nombre"),
        phoneLabel: text("Teléfono"),
        phoneHint: text("Ayuda del teléfono"),
        privacyNote: longText("Aviso al confirmar"),
        submit: text("Botón confirmar"),
        submitting: text("Confirmando…"),
        loadingSlots: text("Cargando horarios…"),
        noSlots: text("Sin horarios ese día"),
        verifying: text("Verificación anti-spam pendiente"),
        confirmedTitle: text("Cita confirmada (título)"),
        confirmedText: longText("Cita confirmada (texto)", "Placeholders: {service}, {when}, {dentist}."),
        manageHint: longText("Guarda tu enlace de gestión"),
        manageLink: text("Enlace: gestionar cita"),
        alternativesTitle: text("Alternativas (título)"),
        alternativesText: longText("Alternativas (texto)"),
        whatsappCta: text("Alternativa: WhatsApp"),
        receptionistCta: text("Alternativa: recepcionista"),
        errors: z
          .object({
            generic: text("Error genérico"),
            network: text("Sin conexión"),
            slotTaken: text("Horario ocupado"),
            verification: text("Verificación fallida"),
            rateLimited: text("Demasiados intentos"),
            notFound: text("Cita no encontrada"),
          })
          .meta({ title: "Errores" }),
        manage: z
          .object({
            metaTitle: text("Título SEO"),
            title: text("Título (h1)"),
            loading: text("Cargando cita…"),
            invalidLink: longText("Enlace inválido"),
            serviceLabel: text("Servicio"),
            whenLabel: text("Fecha y hora"),
            dentistLabel: text("Dentista"),
            statusLabel: text("Estado"),
            statusBooked: text("Estado: confirmada"),
            statusCancelled: text("Estado: cancelada"),
            cancel: text("Botón cancelar"),
            confirmCancel: text("Confirmar cancelación"),
            keep: text("No cancelar"),
            cancelled: text("Cita cancelada"),
            reschedule: text("Botón reagendar"),
            rescheduleSubmit: text("Confirmar nuevo horario"),
            rescheduled: text("Cita reagendada"),
            bookAnother: text("Agendar otra cita"),
          })
          .meta({ title: "Gestionar cita", description: "/[lang]/agendar/gestionar (noindex)." }),
      })
      .meta({ title: "Agendar cita", description: "/[lang]/agendar: reserva en línea (y gestión con el enlace)." }),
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
  .superRefine((content, ctx) => {
    const step = content.assistant.slotStepMinutes;
    content.services.items.forEach((service, i) => {
      if (service.durationMinutes % step)
        ctx.addIssue({
          code: "custom",
          path: ["services", "items", i, "durationMinutes"],
          message: `Debe ser múltiplo de assistant.slotStepMinutes (${step})`,
        });
    });
  })
  .meta({ title: "Contenido del sitio" });

/** Día de la semana Schema.org (`openingHoursSpecification`). */
export const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type Weekday = (typeof weekdays)[number];

const time = (title: string) =>
  z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .meta({ title, description: "HH:MM (24 h)." });

const digits = (title: string) =>
  z
    .string()
    .regex(/^\d{10,15}$/)
    .meta({ title, description: "Formato internacional sin +, espacios ni guiones (p. ej. 523310669107)." });

/**
 * Datos del consultorio sin idioma (`content/clinic.json`, colección `clinic` del CMS).
 * Los lee `site.config.ts`; alimentan la página, el JSON-LD, llms.txt y `/clinic.json`.
 */
export const clinicSchema = z
  .object({
    name: text("Nombre del consultorio"),
    shortName: text("Nombre corto", "Header en móvil."),
    phone: digits("Teléfono"),
    phoneDisplay: text("Teléfono (como se muestra)"),
    whatsapp: digits("WhatsApp"),
    timezone: z
      .string()
      .refine((tz) => {
        try {
          new Intl.DateTimeFormat("en", { timeZone: tz });
          return true;
        } catch {
          return false;
        }
      }, "Zona horaria IANA inválida")
      .meta({ title: "Zona horaria", description: "IANA, p. ej. America/Mexico_City." }),
    address: z
      .object({
        street: text("Calle y número"),
        neighborhood: text("Colonia"),
        postalCode: text("Código postal"),
        city: text("Ciudad"),
        region: text("Estado"),
        regionCode: text("Clave del estado"),
        country: text("País"),
        countryCode: z.string().regex(/^[A-Z]{2}$/).meta({ title: "Clave del país (ISO, p. ej. MX)" }),
      })
      .meta({ title: "Dirección" }),
    openingHours: z
      .array(
        z
          .object({
            days: z.array(z.enum(weekdays).meta({ title: "Día" })).min(1).meta({ title: "Días" }),
            opens: time("Abre"),
            closes: time("Cierra"),
          })
          .refine((h) => h.opens < h.closes, { message: "Debe abrir antes de cerrar", path: ["closes"] })
          .meta({ title: "Horario" }),
      )
      .superRefine((entries, ctx) => {
        // Bloques del mismo día no se traslapan (ni repiten el día).
        for (const day of weekdays) {
          const ranges = entries
            .map((h, i) => ({ ...h, i }))
            .filter((h) => h.days.includes(day))
            .sort((a, b) => a.opens.localeCompare(b.opens));
          for (const h of entries) if (h.days.filter((d) => d === day).length > 1) ctx.addIssue({ code: "custom", message: `${day} repetido` });
          for (let k = 1; k < ranges.length; k++)
            if (ranges[k].opens < ranges[k - 1].closes)
              ctx.addIssue({ code: "custom", path: [ranges[k].i, "opens"], message: `Se traslapa con otro bloque del ${day}` });
        }
      })
      .meta({ title: "Horario", description: "Días no listados = cerrado. Un día puede tener varios bloques (p. ej. mañana y tarde) que no se traslapen; no cruza medianoche." }),
  })
  .strict()
  .meta({ title: "Datos del consultorio" });

export type SiteContent = z.infer<typeof siteContentSchema>;
export type Faq = z.infer<typeof faqSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type DoctorContent = z.infer<typeof doctorContentSchema>;
export type Review = z.infer<typeof reviewSchema>;
export type Assistant = z.infer<typeof assistantSchema>;
export type Clinic = z.infer<typeof clinicSchema>;
