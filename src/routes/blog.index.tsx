import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Badge, Heading, Text } from "@/design-system/my-cozy-library-7c7fd7";
import { SiteHeader } from "@/components/site/SiteHeader";
import { BlogContact, BlogMeta } from "@/components/blog/BlogEditorial";
import { blogPostsQuery } from "@/lib/blog-query";
import { blogImageUrl, localizeBlogPost } from "@/lib/blog";
import { useLanguage } from "@/lib/i18n";
import { SITE_URL, serializeStructuredData } from "@/lib/seo";

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  validateSearch: (search: Record<string, unknown>): { page?: number } => {
    const page = Number(search["page"] ?? 1);
    return { page: Number.isInteger(page) && page > 0 && page <= 10000 ? page : 1 };
  },
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: async ({ context, deps }) => {
    try {
      return await context.queryClient.ensureQueryData({ ...blogPostsQuery(deps.page), revalidateIfStale: true });
    } catch {
      return null;
    }
  },
  head: ({ match, loaderData }) => {
    const page = match.loaderDeps.page;
    const url = `${SITE_URL}/blog${page > 1 ? `?page=${page}` : ""}`;
    const title = `Design & Art Direction Blog${page > 1 ? ` — Page ${page}` : ""} — Igor Cabral`;
    const description = "Articles and project notes by Igor Cabral on graphic design, brand identity and art direction.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { property: "og:url", content: url }, { name: "twitter:card", content: "summary_large_image" }, ...(loaderData === null ? [{ name: "robots", content: "noindex" }] : [])],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: serializeStructuredData({ "@context": "https://schema.org", "@type": "Blog", name: "Igor Cabral — Design & Art Direction Blog", url, author: { "@type": "Person", name: "Igor Cabral", "@id": `${SITE_URL}/#person` } }) }],
    };
  },
  component: BlogPage,
});
function BlogPage() {
  const loaderData = Route.useLoaderData();
  if (!loaderData) return null;
  return <BlogContent />;
}
function BlogContent() {
  const { lang, t } = useLanguage();
  const { page = 1 } = Route.useSearch();
  const { data } = useSuspenseQuery(blogPostsQuery(page));
  const featured = data.posts[0];
  const featuredCopy = featured ? localizeBlogPost(featured, lang) : null;
  const articles = data.posts.slice(1);
  return <div className="min-h-screen bg-ink text-paper">
    <SiteHeader />
    <main className="mx-auto max-w-7xl px-6 pb-12 pt-36">
      <nav aria-label={t.blogBreadcrumb} className="mb-6"><Link to="/" className="text-muted-foreground hover:text-paper">{t.sBack}</Link></nav>
      <header className="grid items-end gap-6 pb-10 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2"><Badge variant="magenta">{t.blog}</Badge><Heading level={1} uppercase>{t.blogTitle}</Heading></div>
        <Text variant="muted">{t.blogLead}</Text>
      </header>
      {featured && featuredCopy ? <>
        <article lang={featuredCopy.lang} className="py-8">
          <Link to="/blog/$slug" params={{ slug: featured.slug }} className="group grid items-start gap-8 focus-visible:outline-accent-lime lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Text variant="caption">{t.blogFeatured}</Text>
              <BlogMeta post={featured} />
              <Heading level={2}>{featuredCopy.title}</Heading>
              {featured.cover_image && <img src={blogImageUrl(featured.cover_image)} alt={featuredCopy.cover_alt} className="aspect-video w-full rounded-sm object-cover" />}
            </div>
            <div className="space-y-6 lg:pt-12"><Text variant="lead">{featuredCopy.excerpt}</Text><div className="flex items-center gap-4 text-accent-yellow"><span className="font-display font-bold">{t.blogRead}</span><span aria-hidden="true" className="text-3xl transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1">↗</span></div></div>
          </Link>
        </article>
        {articles.length > 0 && <section className="pt-10">
          <Heading level={2} className="mb-8">{t.blogLatest}</Heading>
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
            {articles.map((post, index) => {
              const copy = localizeBlogPost(post, lang);
              return <article key={post.id} lang={copy.lang} className="min-w-0">
                <Link to="/blog/$slug" params={{ slug: post.slug }} className="group flex h-full flex-col gap-4 focus-visible:outline-accent-lime">
                  {post.cover_image && <img src={blogImageUrl(post.cover_image)} alt={copy.cover_alt} loading="lazy" className="aspect-video w-full rounded-sm object-cover" />}
                  <div className="flex items-center justify-between gap-4"><BlogMeta post={post} /><span aria-hidden="true" className="font-display text-muted-foreground">{String((page - 1) * 12 + index + 2).padStart(2, "0")}</span></div>
                  <Heading level={3}>{copy.title}</Heading>
                  <Text variant="muted">{copy.excerpt}</Text>
                  <div className="mt-auto flex items-center justify-between gap-4 pt-2 text-accent-yellow"><span className="font-display font-bold">{t.blogRead}</span><span aria-hidden="true" className="text-2xl transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1">↗</span></div>
                </Link>
              </article>;
            })}
          </div>
        </section>}
      </> : <div className="py-12"><Heading level={2}>{page > 1 ? t.blogNoPage : t.blogEmpty}</Heading><Link to="/" className="mt-6 inline-block text-accent-yellow">{t.allProjects}</Link></div>}
      {(page > 1 || data.hasNext) && <nav aria-label={t.blogPages} className="mt-12 flex items-center justify-between gap-4">
        {page > 1 ? <Link to="/blog" search={{ page: page - 1 }} className="text-accent-yellow">← {t.blogPrevious}</Link> : <span />}
        <Text variant="caption">{t.blogPage} {page}</Text>
        {data.hasNext && <Link to="/blog" search={{ page: page + 1 }} className="text-accent-yellow">{t.blogNext} →</Link>}
      </nav>}
      <BlogContact />
    </main>
  </div>;
}
