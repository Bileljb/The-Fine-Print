import { getAllArticles } from "@/lib/content/articles";

// Params live on the layout so they apply to every route under [slug]: the page and its
// opengraph-image. Without this the share images can't be prerendered.
// Cache Components fails the build on an empty list, so with no articles yet a placeholder
// slug stands in; the page 404s it like any unknown slug.
export function generateStaticParams() {
  const slugs = getAllArticles().map((a) => ({ slug: a.slug }));
  return slugs.length ? slugs : [{ slug: "__placeholder__" }];
}

export default function ArticleLayout({ children }: LayoutProps<"/articles/[slug]">) {
  return children;
}
