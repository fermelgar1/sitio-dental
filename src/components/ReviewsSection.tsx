import type { SiteContent } from "@/content";
import { siteConfig, type Locale } from "@/config/site.config";
import { fill, formatRating, isPending } from "@/lib/clinic";
import { Icon } from "./Icon";
import { Section } from "./Section";
import { card } from "./ui";

function Stars({ value, label }: { value: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex gap-0.5 text-accent">
      {Array.from({ length: 5 }, (_, i) => (
        <Icon key={i} name="star" filled={i < value} className="size-5" />
      ))}
    </span>
  );
}

export function ReviewsSection({ locale, content }: { locale: Locale; content: SiteContent }) {
  const { reviews } = content;
  const rating = formatRating(locale);
  const { count, url, value } = siteConfig.rating;
  // Las reseñas placeholder (TODO) no se publican; queda el resumen real de Google.
  const items = reviews.items.filter((r) => !isPending(r.author) && !isPending(r.text));
  return (
    <Section id="opiniones" title={reviews.title} intro={reviews.intro}>
      <div className="mb-10 flex flex-col items-center gap-2 text-center">
        <Stars value={Math.round(value)} label={fill(reviews.starsLabel, { rating })} />
        <p className="font-semibold text-ink-strong">{fill(reviews.summary, { rating, count })}</p>
        {url && (
          <a href={url} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-brand-hover underline-offset-4 hover:underline">
            {reviews.seeAll}
            <Icon name="arrow-right" />
          </a>
        )}
      </div>
      {items.length > 0 && (
      <ul className="grid gap-5 md:grid-cols-3">
        {items.map((review, i) => (
          <li key={i} className={card}>
            <figure className="flex h-full flex-col p-7">
              <Stars value={review.rating} label={fill(reviews.starsLabel, { rating: review.rating })} />
              <blockquote className="mt-4 flex-1 text-ink">“{review.text}”</blockquote>
              <figcaption className="mt-5 font-semibold text-ink-strong">{review.author}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      )}
    </Section>
  );
}
