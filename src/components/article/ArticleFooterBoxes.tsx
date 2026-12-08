import Link from "next/link";
import { Mail, ShieldCheck, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site";

export function Disclaimer() {
  return (
    <aside className="my-8 flex gap-3 rounded-card border border-border bg-surface p-5 text-base text-ink">
      <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-navy" />
      <p>
        <strong>Not financial advice.</strong> This article is for education. Rates and terms change, so check the
        details for your own situation. Read how we research and fact-check in our{" "}
        <Link href="/editorial-policy">editorial policy</Link>.
      </p>
    </aside>
  );
}

/** Inline signup. Phase 6 replaces the button with the real email form. */
export function NewsletterInline() {
  return (
    <section
      aria-labelledby="newsletter-inline-heading"
      className="on-dark my-10 rounded-card bg-navy-700 p-6 text-paper"
    >
      <h2 id="newsletter-inline-heading" className="flex items-center gap-2 font-hand text-3xl text-highlight">
        <Mail aria-hidden className="size-6" />
        One money tip a week
      </h2>
      <p className="mt-2 max-w-xl">
        The new video, the article, one surprising number and one thing to do about it. Plus a free one-page Money Audit
        checklist.
      </p>
      <Button href="/newsletter" variant="highlight" className="mt-4">
        Get the newsletter
      </Button>
    </section>
  );
}

export function ReportError({ slug }: { slug: string }) {
  const params = new URLSearchParams({ type: "error", url: `${site.url}/articles/${slug}` });
  return (
    <p className="my-8 flex items-center gap-2 text-base text-muted">
      <TriangleAlert aria-hidden className="size-4" />
      Spotted an error?{" "}
      <Link href={`/contact?${params.toString()}`} className="font-semibold">
        Tell us and we&apos;ll fix it
      </Link>
    </p>
  );
}
