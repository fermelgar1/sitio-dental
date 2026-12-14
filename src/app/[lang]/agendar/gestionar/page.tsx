import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent, hasLocale } from "@/content";
import { bookingEnabled, localizedUrl, siteConfig } from "@/config/site.config";
import { BookingShell } from "@/components/booking/BookingShell";
import { ManageBooking } from "@/components/booking/ManageBooking";
import { bookingProps } from "@/lib/booking";

/** Gestión de una cita con el enlace recibido al reservar: noindex y fuera del sitemap. */
export async function generateMetadata({ params }: PageProps<"/[lang]/agendar/gestionar">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { booking } = getContent(lang);
  return {
    title: booking.manage.metaTitle,
    description: booking.metaDescription,
    alternates: { canonical: localizedUrl(lang, `${siteConfig.routes.booking.path[lang]}/gestionar`) },
    robots: { index: false, follow: false },
    // El token de gestión va en la URL: no filtrarlo en el Referer de enlaces salientes.
    referrer: "no-referrer",
  };
}

export default async function ManageBookingPage({ params }: PageProps<"/[lang]/agendar/gestionar">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const content = getContent(lang);
  const t = content.booking;
  return (
    <BookingShell locale={lang} content={content} title={t.manage.title}>
      {bookingEnabled ? <ManageBooking {...bookingProps(lang, content)} /> : <p className="text-center text-lead">{t.unavailable}</p>}
    </BookingShell>
  );
}
