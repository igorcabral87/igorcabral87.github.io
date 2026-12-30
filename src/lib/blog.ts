import { z } from "zod";
import { SITE_URL, serializeStructuredData } from "./seo";
import { privatePortfolioPath } from "./portfolio-media";
import { blogTranslations } from "./blog-translations";
type Database = any;

export type BlogPost = Database["public"]["Tables"]["blog_posts"]["Row"];
export const BLOG_PAGE_SIZE = 12;
export const blogSlug = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const imageSchema = z.string().max(2048).refine(value => !value || /^portfolio:\/\/[^\s]+$/.test(value) || /^\/(?!\/)[^\s]*$/.test(value) || /^https:\/\/[^\s]+$/.test(value), "Use an uploaded image, a site image or an HTTPS image URL.");
export const blogInputSchema = z.object({
  title: z.string().trim().min(1).max(200), title_pt: z.string().trim().max(200),
  slug: z.string().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  excerpt: z.string().trim().max(500), excerpt_pt: z.string().trim().max(500),
  content: z.string().trim().max(100000), content_pt: z.string().trim().max(100000),
  category: z.string().trim().min(1).max(80), category_pt: z.string().trim().max(80),
  cover_image: imageSchema, cover_alt: z.string().trim().max(500), cover_alt_pt: z.string().trim().max(500),
  seo_title: z.string().trim().max(200), seo_title_pt: z.string().trim().max(200),
  seo_description: z.string().trim().max(500), seo_description_pt: z.string().trim().max(500),
  published: z.boolean(), language: z.enum(["en", "pt"]),
}).superRefine((post, context) => {
  if (!post.published) return;
  for (const key of ["excerpt", "content"] as const) {
    if (!post[key]) context.addIssue({ code: "custom", path: [key], message: `Add ${key} before publishing.` });
  }
  if (post.cover_image && !post.cover_alt) context.addIssue({ code: "custom", path: ["cover_alt"], message: "Describe the cover image before publishing." });
});
export type BlogInput = z.infer<typeof blogInputSchema>;
export const emptyBlogPost: BlogInput = {
  title: "", title_pt: "", slug: "", excerpt: "", excerpt_pt: "", content: "", content_pt: "",
  category: "Design", category_pt: "", cover_image: "", cover_alt: "", cover_alt_pt: "",
  seo_title: "", seo_title_pt: "", seo_description: "", seo_description_pt: "", published: false, language: "en",
};
/** Language tag of the text shown for a post: its Portuguese fields when the reader chose Portuguese and they exist, else its primary language. */
export function blogContentLang(post: Pick<BlogPost, "language" | "content_pt">, reader: "en" | "pt") {
  return post.language === "pt" || (reader === "pt" && post.content_pt) ? "pt-BR" : "en";
}
/** Localize for readers without changing the article's original search language. */
export type BlogReaderPost = Pick<BlogPost, "slug" | "title" | "title_pt" | "excerpt" | "excerpt_pt" | "category" | "category_pt" | "cover_alt" | "cover_alt_pt" | "published_at" | "language"> & Partial<Pick<BlogPost, "content" | "content_pt" | "seo_title" | "seo_title_pt" | "seo_description" | "seo_description_pt">>;
export function localizeBlogPost(post: BlogReaderPost, reader: "en" | "pt") {
  const translated = blogTranslations[post.slug];
  const useReviewed = reader !== post.language && translated?.language === reader;
  const usePortuguese = reader === "pt" && !!post.content_pt?.trim();
  const fields = ["title", "excerpt", "category", "content", "seo_title", "seo_description"] as const;
  const copy = { title: post.title, excerpt: post.excerpt, category: post.category, content: post.content ?? "", seo_title: post.seo_title ?? "", seo_description: post.seo_description ?? "" };
  for (const field of fields) {
    const portuguese = post[`${field}_pt`];
    copy[field] = reader === "pt" && portuguese?.trim() ? portuguese : useReviewed && translated ? translated[field] : post[field] ?? "";
  }
  return { ...copy, cover_alt: reader === "pt" && post.cover_alt_pt.trim() ? post.cover_alt_pt : post.cover_alt,
    lang: usePortuguese || (useReviewed && reader === "pt") || (!useReviewed && post.language === "pt") ? "pt-BR" : "en" };
}
export function blogImageUrl(value: string) {
  const path = privatePortfolioPath(value);
  return path ? `/api/public/portfolio?path=${encodeURIComponent(path)}` : value;
}
export function blogHead(post?: BlogPost | null) {
  if (!post?.published) return { meta: [{ title: "Article unavailable — Igor Cabral" }, { name: "description", content: "This blog article is unavailable." }, { property: "og:title", content: "Article unavailable — Igor Cabral" }, { property: "og:description", content: "This blog article is unavailable." }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] };
  const url = `${SITE_URL}/blog/${post.slug}`;
  const title = post.seo_title || `${post.title} — Igor Cabral`;
  const description = post.seo_description || post.excerpt;
  const cover = blogImageUrl(post.cover_image);
  const image = cover ? new URL(cover, SITE_URL).href : "";
  const meta = [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "article" }, { property: "og:url", content: url }, { property: "og:locale", content: post.language === "pt" ? "pt_BR" : "en_US" },
    { name: "twitter:card", content: "summary_large_image" }, { name: "author", content: "Igor Cabral" },
    ...(post.published_at ? [{ property: "article:published_time", content: post.published_at }] : []),
    { property: "article:modified_time", content: post.updated_at },
    ...(image.startsWith("https://") ? [{ property: "og:image", content: image }, { name: "twitter:image", content: image }, { property: "og:image:alt", content: post.cover_alt }] : []),
  ];
  return { meta, links: [{ rel: "canonical", href: url }], scripts: [{ type: "application/ld+json", children: serializeStructuredData({
    "@context": "https://schema.org", "@type": "BlogPosting", "@id": `${url}#article`,
    headline: post.title, description: post.excerpt, inLanguage: post.language === "pt" ? "pt-BR" : "en", mainEntityOfPage: url,
    author: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: "Igor Cabral", url: SITE_URL },
    publisher: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: "Igor Cabral" },
    ...(post.published_at ? { datePublished: post.published_at } : {}), dateModified: post.updated_at,
    ...(image.startsWith("https://") ? { image } : {}),
  }) }] };
}
