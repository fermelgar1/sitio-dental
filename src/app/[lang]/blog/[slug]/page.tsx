import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent, hasLocale } from "@/content";
import { formatDate, getPost, getPosts, postLocales, renderPost } from "@/content/blog";
import {
  absoluteUrl,
  localeTags,
  locales,
  postAlternates,
  postPath,
  postUrl,
  routePath,
  siteConfig,
} from "@/config/site.config";
import { buildPostGraph } from "@/config/schema.config";
import { JsonLd } from "@/components/JsonLd";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CmsImage } from "@/components/CmsImage";
import { cmsOgImage } from "@/lib/media";

/** Una página por entrada publicada (sin borradores) en cada idioma; el resto da 404. */
export const dynamicParams = false;
export function generateStaticParams({ params }: { params: { lang: string } }) {
  return hasLocale(params.lang) ? getPosts(params.lang).map(({ slug }) => ({ slug })) : [];
}

function resolve(lang: string, slug: string) {
  if (!hasLocale(lang)) return null;
  const post = getPost(lang, slug);
  return post ? { lang, post, content: getContent(lang) } : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const page = resolve(lang, slug);
  if (!page) return {};
  const { post } = page;
  const url = postUrl(page.lang, slug);
  const image = post.image
    ? cmsOgImage(post.image)
    : { url: absoluteUrl(siteConfig.ogImage[page.lang]), width: 1200, height: 630 };
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url, languages: postAlternates(slug, postLocales(locales, slug)) },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      siteName: siteConfig.name,
      locale: localeTags[page.lang].og,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [siteConfig.name],
      tags: post.tags,
      images: [image],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export default async function BlogPostPage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { lang, slug } = await params;
  const page = resolve(lang, slug);
  if (!page) notFound();
  const { post, content } = page;
  const t = content.blog;
  const tag = localeTags[page.lang].hreflang;
  const other = locales.find((l) => l !== page.lang) ?? page.lang;
  const switchHref = getPost(other, slug) ? postPath(other, slug) : routePath("blog", other);

  return (
    <>
      <JsonLd data={buildPostGraph(page.lang, content, post)} />
      <SiteHeader locale={page.lang} content={content} current="blog" switchHref={switchHref} />
      <main id="contenido" className="flex-1">
        <article aria-labelledby="post-title" className="mx-auto max-w-3xl px-5 py-16 sm:py-20">
          <header className="border-b border-line pb-8">
            <Link href={routePath("blog", page.lang)} className="text-sm text-ink-muted underline hover:text-ink">
              ← {t.backToBlog}
            </Link>
            <h1 id="post-title" className="mt-6 font-display text-display font-bold tracking-tight text-balance">
              {post.title}
            </h1>
            <p className="mt-6 text-lead text-pretty text-ink-muted">{post.description}</p>
            <p className="mt-6 font-mono text-xs text-ink-muted">
              {t.published}: <time dateTime={post.date}>{formatDate(post.date, tag)}</time>
              {post.updated && (
                <>
                  {" · "}
                  {t.updated}: <time dateTime={post.updated}>{formatDate(post.updated, tag)}</time>
                </>
              )}
            </p>
          </header>
          {post.image && (
            <CmsImage
              image={post.image}
              sizes="(min-width: 768px) 728px, calc(100vw - 2.5rem)"
              priority
              className="mt-10 h-auto w-full rounded-xl border border-line"
            />
          )}
          {/* HTML generado en build desde Markdown validado; el HTML crudo se escapa (ver src/content/blog.ts). */}
          <div className="prose mt-10" dangerouslySetInnerHTML={{ __html: renderPost(post) }} />
        </article>
      </main>
      <SiteFooter content={content} locale={page.lang} />
    </>
  );
}
