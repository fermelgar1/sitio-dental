import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { getContent, hasLocale } from "@/content";
import { absoluteUrl, localeTags, locales, routeAlternates, routeUrl, siteConfig } from "@/config/site.config";
import { themeConfig, themeCssVariables } from "@/config/theme.config";
import { cmsOgImage } from "@/lib/media";

// Inter variable: una sola fuente para texto y titulares (700–800 en azul marino).
const sans = Inter({ variable: "--font-sans-family", subsets: ["latin"], display: "swap" });

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: themeConfig.themeColor };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = getContent(lang);
  const ogImage = meta.ogImage
    ? cmsOgImage(meta.ogImage)
    : { url: absoluteUrl(siteConfig.ogImage[lang]), width: 1200, height: 630, alt: siteConfig.name };
  return {
    metadataBase: new URL(siteConfig.url),
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: routeUrl("home", lang),
      languages: routeAlternates("home"),
    },
    openGraph: {
      type: "website",
      title: meta.title,
      description: meta.description,
      url: routeUrl("home", lang),
      siteName: siteConfig.name,
      locale: localeTags[lang].og,
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", images: [ogImage] },
  };
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <html lang={localeTags[lang].hreflang} className={`${sans.variable} h-full antialiased`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCssVariables() }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
