import Link from "next/link";
import type { SiteContent } from "@/content";
import { bookLinkProps, localeTags, locales, routePath as pathOf, siteConfig, type Locale, type RouteId } from "@/config/site.config";
import { Icon } from "./Icon";
import { MenuCloser } from "./MenuCloser";
import { btnBook } from "./ui";

interface SiteHeaderProps {
  locale: Locale;
  content: SiteContent;
  /** Página actual: las anclas apuntan a la home si no es "home" y el cambio de idioma va a la misma página. */
  current?: RouteId;
  /** Destino del cambio de idioma si no es `current` en el otro idioma (p. ej. la traducción de una entrada). */
  switchHref?: string;
}

export function SiteHeader({ locale, content, current = "home", switchHref }: SiteHeaderProps) {
  const { nav } = content;
  // Las páginas de agenda fijan una CSP por <meta> que dura todo el documento: salir de ellas con
  // recarga completa (sin navegación suave de next/link) para no bloquear el widget de voz de la home.
  const NavLink = current === "booking" ? "a" : Link;
  const other = locales.find((l) => l !== locale) ?? locale;
  const home = current === "home" ? "" : pathOf("home", locale);
  const links = [
    { href: `${home}#servicios`, label: nav.services },
    { href: `${home}#doctores`, label: nav.doctors },
    { href: `${home}#recepcionista`, label: nav.receptionist },
    { href: `${home}#opiniones`, label: nav.reviews },
    { href: `${home}#faq`, label: nav.faq },
    { href: `${home}#contacto`, label: nav.contact },
  ];
  const book = (
    <a {...bookLinkProps(locale)} className={`${btnBook} px-4 py-2 text-sm`}>
      <Icon name="calendar" />
      {nav.book}
    </a>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card/90 backdrop-blur">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-md focus:bg-brand focus:px-3 focus:py-2 focus:text-brand-ink"
      >
        {nav.skipToContent}
      </a>
      <nav aria-label={nav.mainLabel} className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <NavLink href={`/${locale}/`} className="font-display text-lg font-extrabold leading-tight tracking-tight text-ink-strong">
          <span className="lg:hidden">{siteConfig.shortName}</span>
          <span className="hidden lg:inline">{siteConfig.name}</span>
        </NavLink>
        <ul className="hidden items-center gap-5 text-sm font-medium text-ink-muted xl:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="transition-colors hover:text-brand-hover">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <NavLink
            href={switchHref ?? pathOf(current, other)}
            hrefLang={localeTags[other].hreflang}
            lang={other}
            aria-label={`${nav.switchLanguage}: ${localeTags[other].label}`}
            className="rounded-full border border-line px-2.5 py-1.5 text-xs font-semibold uppercase text-ink-muted transition-colors hover:text-ink-strong"
          >
            {other}
          </NavLink>
          <span className="hidden sm:inline-flex">{book}</span>
          {/* Menú móvil: <details> nativo; MenuCloser lo cierra al elegir una sección. */}
          <details data-menu="" className="group xl:hidden">
            <summary className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-line text-ink-strong">
              <Icon name="menu" />
              <span className="sr-only">{nav.menu}</span>
            </summary>
            <div className="absolute inset-x-0 top-full border-b border-line bg-card px-5 pb-5 shadow-soft">
              <ul className="flex flex-col divide-y divide-line text-base font-medium text-ink-strong">
                {links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="block py-3 hover:text-brand-hover">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-3 sm:hidden">{book}</div>
            </div>
          </details>
          <MenuCloser />
        </div>
      </nav>
    </header>
  );
}
