import type { SiteContent } from "@/content";
import type { Locale } from "@/config/site.config";
import { isPending, resolvedFaqs } from "@/lib/clinic";
import { Section } from "./Section";
import { card } from "./ui";

/**
 * Acordeón con <details name> nativo (exclusivo: solo uno abierto): cero JavaScript y contenido visible para crawlers.
 * Las respuestas pendientes (TODO) no se muestran. Las mismas FAQs (ya resueltas con datos de site.config) alimentan el FAQPage JSON-LD y llms.txt.
 */
export function FaqAccordion({ locale, content }: { locale: Locale; content: SiteContent }) {
  return (
    <Section id="faq" title={content.faq.title} className="bg-surface-raised">
      <div className={`${card} mx-auto max-w-3xl divide-y divide-line`}>
        {resolvedFaqs(locale, content)
          .filter((item) => !isPending(item.answer))
          .map((item, i) => (
          <details key={item.question} name="faq" className="group" open={i === 0}>
            <summary className="flex cursor-pointer items-start justify-between gap-6 p-6 font-semibold">
              <h3 className="text-left text-base text-ink-strong sm:text-lg">{item.question}</h3>
              <span aria-hidden="true" className="faq-icon mt-1 text-xl leading-none text-brand transition-transform">
                +
              </span>
            </summary>
            <p className="px-6 pb-6 text-ink-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
