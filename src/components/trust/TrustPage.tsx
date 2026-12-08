import { PlaceholderBanner } from "@/components/article/PlaceholderBanner";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { getPage } from "@/lib/content/pages";
import { formatDate } from "@/lib/format";

const DRAFT_NOTE = "Details on this page are placeholders. Review and complete it before launch.";

/**
 * Renders content/pages/{slug}.mdx with a title, intro and "last updated" date.
 * `children` render after the page text (e.g. the corrections log).
 */
export async function TrustPage({ slug, children }: { slug: string; children?: React.ReactNode }) {
  const page = getPage(slug);
  const { default: Body } = await import(`@content/pages/${slug}.mdx`);

  return (
    <Container size="prose" className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: page.title }]} />
      <div className="mt-6">
        {page.placeholder && <PlaceholderBanner message={page.placeholderNote ?? DRAFT_NOTE} />}
      </div>
      <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{page.title}</h1>
      <p className="mt-3 text-lg text-muted sm:text-xl">{page.intro}</p>
      <p className="mt-4 border-b border-border pb-4 text-sm text-muted">
        Last updated <time dateTime={page.updatedAt}>{formatDate(page.updatedAt)}</time>
      </p>
      <div className="article-body mt-8">
        <Body />
      </div>
      {children}
    </Container>
  );
}
