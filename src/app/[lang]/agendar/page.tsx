import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent, hasLocale } from "@/content";
import { absoluteUrl, bookingEnabled, localeTags, routeAlternates, routeUrl, siteConfig } from "@/config/site.config";
import { BookingShell } from "@/components/booking/BookingShell";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { bookingProps } from "@/lib/booking";

export async function generateMetadata({ params }: PageProps<"/[lang]/agendar">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { booking } = getContent(lang);
  const url = routeUrl("booking", lang);
  return {
    title: booking.metaTitle,
    description: booking.metaDescription,
    alternates: { canonical: url, languages: routeAlternates("booking") },
    ...(!bookingEnabled && { robots: { index: false, follow: true } }),
    openGraph: {
      type: "website",
      title: booking.metaTitle,
      description: booking.metaDescription,
      url,
      siteName: siteConfig.name,
      locale: localeTags[lang].og,
      images: [{ url: absoluteUrl(siteConfig.ogImage[lang]), width: 1200, height: 630 }],
    },
  };
}

export default async function BookingPage({ params }: PageProps<"/[lang]/agendar">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const content = getContent(lang);
  const t = content.booking;
  return (
    <BookingShell locale={lang} content={content} title={t.title} intro={t.intro}>
      {bookingEnabled ? <BookingWidget {...bookingProps(lang, content)} /> : <p className="text-center text-lead">{t.unavailable}</p>}
    </BookingShell>
  );
}
