/**
 * `/clinic.json` (es) y `/clinic.en.json`: toda la información que usa la recepcionista de voz
 * (fermelgar1/elevenlabs-voice-agent), generada en el build desde el CMS. Se valida con zod:
 * si sale mal formado, el build falla. Los textos con `TODO` salen como `null`; nunca se inventan.
 */
import { createHash } from "node:crypto";
import { z } from "zod";
import { clinic, getContent } from "@/content";
import { doctorsWithContent, dayBlocks, fill, isPending, resolvedFaqs } from "@/lib/clinic";
import { fullAddress, weekdays, type Locale } from "@/config/site.config";

const dayKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

const nullableText = z.string().min(1).nullable();
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
/** Bloques `["HH:MM","HH:MM"]` de un día; vacío = cerrado. */
const blocks = z.array(z.tuple([hhmm, hhmm]));

export const clinicDataSchema = z
  .object({
    version: z.string().regex(/^[0-9a-f]{12}$/),
    locale: z.enum(["es", "en"]),
    name: z.string().min(1),
    address: z.string().min(1),
    phone: z.string().min(1),
    whatsapp: z.string().min(1),
    timezone: z.string().min(1),
    hours: z.object({ mon: blocks, tue: blocks, wed: blocks, thu: blocks, fri: blocks, sat: blocks, sun: blocks }),
    scheduling: z.object({
      slot_step_minutes: z.number().int().positive(),
      min_notice_minutes: z.number().int().min(0),
      booking_horizon_days: z.number().int().positive(),
    }),
    assistant: z.object({ name: nullableText, greeting: nullableText, policies: z.array(z.string().min(1)) }),
    services: z.array(
      z.object({
        id: z.string().min(1),
        name: nullableText,
        description: nullableText,
        price: nullableText,
        duration_minutes: z.number().int().positive(),
        bookable: z.boolean(),
      }),
    ),
    doctors: z.array(z.object({ id: z.string().min(1), name: z.string().min(1), specialty: nullableText, license: nullableText })),
    faq: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })),
  })
  .strict();

export type ClinicData = z.infer<typeof clinicDataSchema>;

/** `null` si el texto es un placeholder `TODO` o está vacío. */
const orNull = (value: string | undefined) => (value && !isPending(value) ? value : null);

export function buildClinicData(locale: Locale): ClinicData {
  const content = getContent(locale);
  const { assistant } = content;
  const name = orNull(assistant.assistantName);
  const greeting = name ? orNull(fill(assistant.greeting, { clinic: clinic.name, name })) : null;

  const data: Omit<ClinicData, "version"> = {
    locale,
    name: clinic.name,
    address: fullAddress(),
    phone: `+${clinic.phone}`,
    whatsapp: `+${clinic.whatsapp}`,
    timezone: clinic.timezone,
    hours: Object.fromEntries(weekdays.map((day, i) => [dayKeys[i], dayBlocks(day)])) as ClinicData["hours"],
    scheduling: {
      slot_step_minutes: assistant.slotStepMinutes,
      min_notice_minutes: assistant.minNoticeMinutes,
      booking_horizon_days: assistant.bookingHorizonDays,
    },
    assistant: {
      name,
      greeting,
      policies: assistant.policies.filter((p) => !isPending(p)),
    },
    services: content.services.items.map((s) => ({
      id: s.id,
      name: orNull(s.name),
      description: orNull(s.description),
      price: orNull(s.price),
      duration_minutes: s.durationMinutes,
      bookable: s.bookable,
    })),
    doctors: doctorsWithContent(content).map((d) => ({ id: d.id, name: d.name, specialty: orNull(d.role), license: orNull(d.license) })),
    // FAQ con respuesta pendiente no se publican (igual que en llms.txt).
    faq: resolvedFaqs(locale, content).filter((f) => !isPending(f.question) && !isPending(f.answer)),
  };

  const version = createHash("sha256").update(JSON.stringify(data)).digest("hex").slice(0, 12);
  const result = clinicDataSchema.safeParse({ version, ...data });
  if (!result.success) throw new Error(`/clinic.json (${locale}) mal formado:\n${z.prettifyError(result.error)}`);
  return result.data;
}

export function clinicDataResponse(locale: Locale) {
  return Response.json(buildClinicData(locale));
}
