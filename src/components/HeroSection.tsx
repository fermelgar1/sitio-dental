import type { SiteContent } from "@/content";
import { siteConfig, whatsappHref, type Locale } from "@/config/site.config";
import { fill, formatRating } from "@/lib/clinic";
import { Icon } from "./Icon";
import { VoiceButton } from "./VoiceButton";
import { btnBook, btnOutline, btnPrimary, card } from "./ui";

export function HeroSection({ locale, content }: { locale: Locale; content: SiteContent }) {
  const { hero } = content;
  const rating = { rating: formatRating(locale), count: siteConfig.rating.count };
  return (
    <section aria-labelledby="hero-title" className="border-b border-line">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:py-20 lg:grid-cols-[1.25fr_1fr] lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-1.5 text-sm font-semibold text-brand-hover">
            <Icon name="map-pin" />
            {hero.eyebrow}
          </p>
          <h1
            id="hero-title"
            className="mt-6 font-display text-display font-extrabold tracking-tight text-balance text-ink-strong"
          >
            {hero.title}
          </h1>
          <p className="mt-6 max-w-xl text-lead text-pretty text-ink-muted">{hero.subtitle}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap [&>a]:whitespace-nowrap">
            <a href={whatsappHref(locale)} target="_blank" rel="noopener" className={btnBook}>
              <Icon name="message-circle" />
              {hero.whatsappCta}
            </a>
            <VoiceButton locale={locale} className={btnOutline}>
              <Icon name="mic" />
              {hero.voiceCta}
            </VoiceButton>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ink-muted">
            <li className="inline-flex items-center gap-1.5">
              <Icon name="star" filled className="size-4 text-accent" />
              {fill(hero.ratingLabel, rating)}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Icon name="check" className="size-4 text-brand" />
              {hero.specialty}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Icon name="check" className="size-4 text-brand" />
              {hero.doctorsLabel}
            </li>
          </ul>
        </div>

        <aside aria-labelledby="hero-receptionist" className={`${card} p-8 text-center`}>
          <div aria-hidden="true" className="voice-orb relative mx-auto size-28 rounded-full" />
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-hover">
            <span className="size-2 rounded-full bg-brand" />
            {hero.receptionistStatus}
          </p>
          <h2 id="hero-receptionist" className="mt-4 text-xl font-extrabold text-ink-strong">
            {hero.receptionistTitle}
          </h2>
          <p className="mt-2 text-ink-muted">{hero.receptionistBody}</p>
          <VoiceButton locale={locale} className={`${btnPrimary} mt-6 w-full`}>
            <Icon name="mic" />
            {hero.receptionistCta}
          </VoiceButton>
        </aside>
      </div>
    </section>
  );
}
