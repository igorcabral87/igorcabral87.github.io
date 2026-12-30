import { Link } from "@tanstack/react-router";
import { Badge, Button, Heading, Text } from "@/design-system/my-cozy-library-7c7fd7";
import { useLanguage } from "@/lib/i18n";
import { localizeBlogPost, type BlogReaderPost } from "@/lib/blog";

export function BlogMeta({ post }: { post: BlogReaderPost }) {
  const { lang } = useLanguage();
  const copy = localizeBlogPost(post, lang);
  return <div className="flex flex-wrap items-center gap-3">
    <Badge variant="lime">{copy.category}</Badge>
    {post.published_at && <Text variant="caption"><time dateTime={post.published_at}>{new Date(post.published_at).toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })}</time></Text>}
  </div>;
}

export function BlogContact() {
  const { t } = useLanguage();
  return <section className="mt-12 flex flex-wrap items-end justify-between gap-8 py-12">
    <div className="space-y-4"><Heading level={2}>{t.letsTalk}</Heading><Text variant="muted">{t.blogProjectLead}</Text></div>
    <Link to="/briefing"><Button tabIndex={-1} size="lg">{t.sBrief} ↗</Button></Link>
  </section>;
}