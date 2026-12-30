import { queryOptions } from "@tanstack/react-query";
import { blogTranslations } from "./blog-translations";
const posts: any[] = Object.entries(blogTranslations).map(([slug, t]) => ({ ...t, id: slug, slug, cover_image: "", cover_alt: "", cover_alt_pt: "", published_at: null }));
const q = (key: unknown[], value: any) => queryOptions({ queryKey: key, queryFn: async () => value, initialData: value });
export const blogPostsQuery = (page = 1) => q(["blog", page], { posts, hasNext: false });
export const blogPostQuery = (slug: string) => q(["post", slug], posts.find((p) => p.slug === slug) ?? null);
