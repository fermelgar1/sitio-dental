import type { SiteContent } from "@/content";
import { fullAddress, mapsHref, siteConfig, whatsappHref, type Locale } from "@/config/site.config";
import { Icon } from "./Icon";

/** Barra superior: dirección + WhatsApp. */
export function TopBar({ locale, content }: { locale: Locale; content: SiteContent }) {
  return (
    <div className="bg-ink-strong text-sm text-white/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2">
        <a
          href={mapsHref()}
          target="_blank"
          rel="noopener"
          className="hidden min-w-0 items-center gap-1.5 transition-colors hover:text-white sm:inline-flex"
        >
          <Icon name="map-pin" />
          <span className="truncate">{fullAddress()}</span>
        </a>
        <a
          href={whatsappHref(locale)}
          target="_blank"
          rel="noopener"
          className="inline-flex shrink-0 items-center gap-1.5 font-medium transition-colors hover:text-white"
        >
          <Icon name="message-circle" />
          {content.nav.whatsapp} {siteConfig.contact.phoneDisplay}
        </a>
      </div>
    </div>
  );
}
