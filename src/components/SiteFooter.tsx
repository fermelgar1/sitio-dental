import type { SiteContent } from "@/content";
import { fullAddress, responsibleDoctor, routePath, siteConfig, type Locale } from "@/config/site.config";

/** Footer con los datos sanitarios del responsable (cédula + COFEPRIS: requisito de publicidad en salud). */
export function SiteFooter({ content, locale }: { content: SiteContent; locale: Locale }) {
  const { footer } = content;
  const doctor = responsibleDoctor();
  return (
    <footer className="bg-ink-strong py-12 text-sm text-white/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5">
        <div>
          <p className="text-lg font-extrabold text-white">{siteConfig.name}</p>
          <address className="mt-1 not-italic">{fullAddress()}</address>
        </div>
        {doctor && (
          <p>
            {footer.responsible} <span className="font-semibold text-white">{doctor.name}</span>
            {doctor.license && (
              <>
                {" · "}
                {footer.licenseLabel} {doctor.license}
              </>
            )}
            {doctor.cofepris && (
              <>
                {" · "}
                {footer.cofeprisLabel} {doctor.cofepris}
              </>
            )}
          </p>
        )}
        <div className="flex flex-col gap-2 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. {footer.rights}
          </p>
          <div className="flex gap-5">
          <a href={routePath("blog", locale)} className="font-semibold text-white underline-offset-4 hover:underline">
            {footer.blog}
          </a>
          {siteConfig.privacyUrl ? (
            <a href={siteConfig.privacyUrl} className="font-semibold text-white underline-offset-4 hover:underline">
              {footer.privacy}
            </a>
          ) : (
            <span>{footer.privacy}</span>
          )}
          </div>
        </div>
      </div>
    </footer>
  );
}
