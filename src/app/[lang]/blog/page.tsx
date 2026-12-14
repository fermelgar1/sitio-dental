import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent, hasLocale } from "@/content";
import { formatDate, getPosts } from "@/content/blog";
import { absoluteUrl, localeTags, postPath, routeAlternates, routeUrl, siteConfig } from "@/config/site.config";
import { buildBlogGraph } from "@/config/schema.config";
import { JsonLd } from "@/components/JsonLd";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { blog } = getContent(lang);
  const url = routeUrl("blog", lang);
  return {
    title: blog.metaTitle,
    description: blog.metaDescription,
    alternates: { canonical: url, languages: routeAlternates("blog") },
    openGraph: {
      type: "website",
      title: blog.metaTitle,
      description: blog.metaDescription,
      url,
      siteName: siteConfig.name,
      locale: localeTags[lang].og,
      images: [{ url: absoluteUrl(siteConfig.ogImage[lang]), width: 1200, height: 630 }],
    },
  };
}

export default async function BlogIndex({ params }: PageProps<"/[lang]/blog">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const content = getContent(lang);
  const t = content.blog;
  const posts = getPosts(lang);
  const tag = localeTags[lang].hreflang;

  return (
    <>
      <JsonLd data={buildBlogGraph(lang, content, posts)} />
      <SiteHeader locale={lang} content={content} current="blog" />
      <main id="contenido" className="flex-1">
        <section aria-labelledby="blog-title" className="border-b border-line bg-surface-raised">
          <div className="mx-auto max-w-4xl px-5 py-20 text-center sm:py-24">
            <p className="text-sm font-medium text-ink-muted">{t.eyebrow}</p>
            <h1 id="blog-title" className="mt-3 font-display text-display font-bold tracking-tight text-balance">
              {t.title}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lead text-pretty text-ink-muted">{t.intro}</p>
          </div>
        </section>

        <div className="mx-auto max-w-3xl px-5 py-16 sm:py-20">
          {posts.length === 0 ? (
            <p className="text-center text-ink-muted">{t.empty}</p>
          ) : (
            <ul className="space-y-6">
              {posts.map((post) => (
                <li key={post.slug}>
                  <article className="relative rounded-card border border-line bg-surface-raised p-6 transition-colors hover:border-brand-300">
                    <p className="font-mono text-xs text-ink-muted">
                      <time dateTime={post.date}>{formatDate(post.date, tag)}</time>
                    </p>
                    <h2 className="mt-2 font-display text-heading font-bold text-balance">
                      <Link href={postPath(lang, post.slug)} className="after:absolute after:inset-0">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-3 text-pretty text-ink-muted">{post.description}</p>
                    <p aria-hidden="true" className="mt-4 text-sm font-semibold text-brand-700">
                      {t.readMore} →
                    </p>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <SiteFooter content={content} locale={lang} />
    </>
  );
}
