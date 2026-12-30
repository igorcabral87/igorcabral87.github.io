import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import type { Paragraph, Root, RootContent } from "mdast";
import { Heading, Text } from "@/design-system/my-cozy-library-7c7fd7";
import { SiteHeader } from "@/components/site/SiteHeader";
import { BlogContact, BlogMeta } from "@/components/blog/BlogEditorial";
import { blogPostQuery } from "@/lib/blog-query";
import { blogHead, blogImageUrl, localizeBlogPost } from "@/lib/blog";
import { useLanguage } from "@/lib/i18n";

export const Route = createFileRoute("/blog/$slug")({
  staticData: { sitemap: true },
  loader: async ({ params, context }) => {
    let post;
    try {
      post = await context.queryClient.ensureQueryData({ ...blogPostQuery(params.slug), revalidateIfStale: true });
    } catch {
      return null;
    }
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => loaderData === null
    ? { meta: [{ title: "Maintenance — Igor Cabral" }, { name: "robots", content: "noindex" }] }
    : blogHead(loaderData),
  notFoundComponent: MissingArticle,
  component: ArticlePage,
});
function MissingArticle() {
  const { t } = useLanguage();
  return <div className="min-h-screen bg-ink text-paper"><SiteHeader /><main className="mx-auto max-w-5xl px-6 py-36"><Heading level={1}>{t.blogMissing}</Heading><Link to="/blog" className="mt-8 inline-block text-accent-yellow">{t.blogBack}</Link></main></div>;
}
/** Group consecutive prose blocks without changing words, headings or lists. */
function compactParagraphs() {
  return (tree: Root) => {
    const children: RootContent[] = [];
    let previous: Paragraph | undefined;
    let count = 0;
    const textLength = (node: unknown): number => {
      if (typeof node !== "object" || node === null) return 0;
      if ("value" in node && typeof node.value === "string") return node.value.length;
      if ("children" in node && Array.isArray(node.children)) return node.children.reduce((sum: number, child: unknown) => sum + textLength(child), 0);
      return 0;
    };
    for (const node of tree.children) {
      if (node.type !== "paragraph" || node.children.some(child => child.type === "image" || child.type === "imageReference")) {
        previous = undefined;
        count = 0;
        children.push(node);
        continue;
      }
      if (previous && count < 3 && textLength(previous) + textLength(node) < 480) {
        previous.children.push({ type: "text", value: " " }, ...node.children);
        count += 1;
      } else {
        previous = { ...node, children: [...node.children] };
        count = 1;
        children.push(previous);
      }
    }
    tree.children = children;
  };
}
function ArticlePage() {
  const loaderData = Route.useLoaderData();
  if (!loaderData) return null;
  return <ArticleContent />;
}
function ArticleContent() {
  const { lang, t } = useLanguage();
  const { slug } = Route.useParams();
  const { data: post } = useSuspenseQuery(blogPostQuery(slug));
  const copy = post ? localizeBlogPost(post, lang) : null;
  useEffect(() => {
    if (!copy) return;
    const title = copy.seo_title || `${copy.title} — Igor Cabral`;
    const description = copy.seo_description || copy.excerpt;
    document.title = title;
    const values = [
      ['meta[name="description"]', description],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', description],
      ['meta[property="og:image:alt"]', copy.cover_alt],
    ];
    const originals = values.flatMap(([selector, value]) => {
      if (!selector || value === undefined) return [];
      const element = document.querySelector(selector);
      if (!element) return [];
      const content = element.getAttribute("content") ?? "";
      element.setAttribute("content", value);
      return [{ element, content }];
    });
    return () => {
      for (const { element, content } of originals) element.setAttribute("content", content);
    };
  }, [copy?.title, copy?.excerpt, copy?.seo_title, copy?.seo_description, copy?.cover_alt]);
  if (!post || !copy) return <MissingArticle />;
  const sections = copy.content.split("\n").flatMap((line, index) => {
    const heading = /^#{1,2}\s+(.+)$/.exec(line);
    return heading?.[1] ? [{ id: `section-${index + 1}`, title: heading[1].replace(/[*_`]/g, "") }] : [];
  });
  return <div className="min-h-screen bg-ink text-paper"><SiteHeader />
    <main className="mx-auto max-w-7xl px-6 pb-12 pt-36">
      <nav aria-label={t.blogBreadcrumb} className="mb-8 flex flex-wrap gap-3 text-muted-foreground"><Link to="/" className="hover:text-paper">{t.blogHome}</Link><span aria-hidden="true">/</span><Link to="/blog" className="hover:text-paper">{t.blog}</Link></nav>
      <article lang={copy.lang}>
        <header className="mx-auto max-w-5xl space-y-6 py-6">
          <BlogMeta post={post} />
          <Heading level={1}>{copy.title}</Heading>
          <div className="grid items-end gap-6 lg:grid-cols-3"><div className="lg:col-span-2"><Text variant="lead">{copy.excerpt}</Text></div><Text variant="caption">Igor Cabral</Text></div>
        </header>
        {post.cover_image && <img src={blogImageUrl(post.cover_image)} alt={copy.cover_alt} className="mx-auto mt-8 aspect-video w-full max-w-5xl rounded-sm object-cover" />}
        <div className="mx-auto mt-12 grid max-w-5xl items-start gap-12 lg:grid-cols-3">
          {sections.length > 0 && <aside className="lg:sticky lg:top-36"><nav aria-label={t.blogContents} className="space-y-4"><Text variant="caption">{t.blogContents}</Text><ol className="space-y-3">{sections.map(section => <li key={section.id}><a href={`#${section.id}`} className="font-body text-sm text-muted-foreground hover:text-accent-yellow focus-visible:outline-accent-lime">{section.title}</a></li>)}</ol></nav></aside>}
          <div className="min-w-0 max-w-2xl break-words lg:col-span-2">
            <ReactMarkdown remarkPlugins={[compactParagraphs]} components={{
              h1: ({ children, node }) => <section id={`section-${node?.position?.start.line ?? 0}`} className="mb-4 mt-8 scroll-mt-36"><Heading level={2}>{children}</Heading></section>,
              h2: ({ children, node }) => <section id={`section-${node?.position?.start.line ?? 0}`} className="mb-4 mt-8 scroll-mt-36"><Heading level={2}>{children}</Heading></section>,
              h3: ({ children }) => <Heading level={3} className="mb-4 mt-8">{children}</Heading>,
              h4: ({ children }) => <Heading level={4} className="mb-4 mt-6">{children}</Heading>,
              h5: ({ children }) => <Heading level={4} className="mb-4 mt-6">{children}</Heading>,
              h6: ({ children }) => <Heading level={4} className="mb-4 mt-6">{children}</Heading>,
              p: ({ children }) => <Text className="mb-4 leading-normal">{children}</Text>,
              ul: ({ children }) => <ul className="mb-4 list-disc space-y-2 pl-6 font-body leading-normal">{children}</ul>,
              ol: ({ children }) => <ol className="mb-4 list-decimal space-y-2 pl-6 font-body leading-normal">{children}</ol>,
              a: ({ children, href }) => <a href={href} className="text-accent-yellow underline underline-offset-4">{children}</a>,
              img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" className="my-8 w-full rounded-sm" />,
              pre: ({ children }) => <pre className="mb-6 overflow-x-auto bg-surface p-4">{children}</pre>,
              blockquote: ({ children }) => <blockquote className="mb-6 pl-6 text-muted-foreground">{children}</blockquote>,
            }}>{copy.content}</ReactMarkdown>
          </div>
        </div>
      </article>
      <div className="mx-auto max-w-5xl"><BlogContact /><Link to="/blog" className="inline-block text-accent-yellow">{t.blogBack}</Link></div>
    </main>
  </div>;
}
