import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { ArticleImage } from "@/components/mdx/ArticleImage";
import { Compare } from "@/components/mdx/Compare";
import { Footnote } from "@/components/mdx/Footnote";
import { MathBreakdown, Step } from "@/components/mdx/MathBreakdown";
import { Tool } from "@/components/mdx/Tool";
import { YouTubeLink } from "@/components/mdx/YouTubeLink";
import { Callout } from "@/components/ui/Callout";
import { Mark } from "@/components/ui/Mark";
import { Stat } from "@/components/ui/Stat";

const components: MDXComponents = {
  // Internal links use client-side navigation; external links open in a new tab.
  a: ({ href = "", children, ...props }) =>
    href.startsWith("/") || href.startsWith("#") ? (
      <Link href={href} {...props}>
        {children}
      </Link>
    ) : (
      <a href={href} target="_blank" rel="noopener" {...props}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    ),
  // Wide tables scroll inside their own box instead of the page.
  table: (props) => (
    <div className="my-6 overflow-x-auto rounded-card border border-border bg-surface">
      <table {...props} />
    </div>
  ),
  // Markdown images go through next/image with their real size.
  img: ({ src, alt, title }) => <ArticleImage src={typeof src === "string" ? src : ""} alt={alt} title={title} />,
  Mark,
  Stat,
  Callout,
  MathBreakdown,
  Step,
  Compare,
  Tool,
  Footnote,
  YouTubeLink,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
