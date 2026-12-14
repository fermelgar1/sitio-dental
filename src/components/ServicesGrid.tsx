import type { SiteContent } from "@/content";
import { isPending } from "@/lib/clinic";
import { Icon } from "./Icon";
import { Section } from "./Section";
import { card } from "./ui";

export function ServicesGrid({ content }: { content: SiteContent }) {
  const { services } = content;
  return (
    <Section id="servicios" title={services.title} intro={services.intro}>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.items.map((service) => (
          <li
            key={service.id}
            className={`${card} lift relative flex flex-col p-7 ${service.featured ? "border-brand ring-2 ring-brand" : ""}`}
          >
            {service.featured && (
              <p className="absolute -top-3 left-7 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-brand-ink">
                {services.featuredLabel}
              </p>
            )}
            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-hover">
              <Icon name={service.icon} className="size-6" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-ink-strong">{service.name}</h3>
            <p className="mt-1.5 flex-1 text-ink-muted">{service.description}</p>
            <p className="mt-5 text-sm text-ink-muted">
              {services.fromLabel}{" "}
              <span className="text-lg font-bold text-ink-strong">{isPending(service.price) ? "$___" : service.price}</span>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
