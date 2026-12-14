import type { SiteContent } from "@/content";
import { doctorWhatsappHref, instagramUrl, type Locale } from "@/config/site.config";
import { doctorsWithContent, initials } from "@/lib/clinic";
import { CmsImage } from "./CmsImage";
import { Icon } from "./Icon";
import { Section } from "./Section";
import { btnOutline, btnPrimary, card } from "./ui";

export function DoctorsSection({ locale, content }: { locale: Locale; content: SiteContent }) {
  const { doctors } = content;
  return (
    <Section id="doctores" title={doctors.title} intro={doctors.intro} className="bg-surface-raised">
      <ul className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
        {doctorsWithContent(content).map((doctor) => (
          <li key={doctor.id} className={`${card} flex flex-col p-8`}>
            {doctor.photo ? (
              <CmsImage
                image={doctor.photo}
                sizes="96px"
                className="size-24 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-24 items-center justify-center rounded-full bg-brand-100 text-3xl font-extrabold text-ink-strong"
              >
                {initials(doctor.name)}
              </span>
            )}
            <h3 className="mt-6 text-xl font-extrabold text-ink-strong">{doctor.name}</h3>
            <p className="mt-1 font-semibold text-brand-hover">{doctor.role}</p>
            <p className="mt-3 text-ink-muted">{doctor.bio}</p>
            <ul className="mt-4 flex-1 space-y-1.5 text-sm text-ink">
              {doctor.credentials.map((credential) => (
                <li key={credential} className="flex items-start gap-2">
                  <Icon name="check" className="mt-0.5 size-4 text-brand" />
                  {credential}
                </li>
              ))}
              {doctor.license && (
                <li className="flex items-start gap-2">
                  <Icon name="check" className="mt-0.5 size-4 text-brand" />
                  {doctors.licenseLabel} {doctor.license}
                </li>
              )}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              {doctor.instagram && (
                <a href={instagramUrl(doctor.instagram)} target="_blank" rel="noopener" className={`${btnOutline} px-4 py-2.5 text-sm`}>
                  <Icon name="instagram" />
                  {doctors.instagramCta}
                  <span className="sr-only">: {doctor.name}</span>
                </a>
              )}
              <a
                href={doctorWhatsappHref(doctor, locale)}
                target="_blank"
                rel="noopener"
                className={`${btnPrimary} px-4 py-2.5 text-sm`}
              >
                <Icon name="message-circle" />
                {doctors.whatsappCta}
                <span className="sr-only">: {doctor.name}</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
