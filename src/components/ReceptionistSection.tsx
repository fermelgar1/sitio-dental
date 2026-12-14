import type { SiteContent } from "@/content";
import { whatsappHref, type Locale } from "@/config/site.config";
import { Icon } from "./Icon";
import { Section } from "./Section";
import { VoiceButton } from "./VoiceButton";

/** Banda azul marino de la recepcionista virtual (ElevenLabs). */
export function ReceptionistSection({ locale, content }: { locale: Locale; content: SiteContent }) {
  const { receptionist, nav } = content;
  return (
    <Section
      id="recepcionista"
      tone="dark"
      eyebrow={receptionist.eyebrow}
      title={receptionist.title}
      intro={receptionist.intro}
    >
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-10 text-center">
        <ul className="grid w-full gap-3 sm:grid-cols-3">
          {receptionist.points.map((point) => (
            <li key={point} className="flex items-center justify-center gap-2 rounded-2xl bg-white/5 px-4 py-4 text-white/90">
              <Icon name="check" className="size-5 shrink-0 text-brand-300" />
              {point}
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="voice-orb relative size-24 rounded-full" />
        <div className="flex flex-col items-center gap-4">
          <VoiceButton
            locale={locale}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 font-semibold text-ink-strong transition-colors lift hover:bg-brand-100"
          >
            <Icon name="mic" />
            {receptionist.cta}
          </VoiceButton>
          <p className="max-w-md text-sm text-white/75">
            {receptionist.note}{" "}
            <a href={whatsappHref(locale)} target="_blank" rel="noopener" className="font-semibold text-white underline underline-offset-4">
              {nav.whatsapp}
            </a>
          </p>
        </div>
      </div>
    </Section>
  );
}
