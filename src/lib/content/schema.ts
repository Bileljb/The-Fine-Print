import { z } from "zod";
import { topicSlugs } from "@/lib/topics";

const isoDate = z.iso.date(); // "YYYY-MM-DD"

export const sourceSchema = z.object({
  label: z.string().min(3),
  url: z.url({ protocol: /^https?$/ }),
  year: z.number().int().min(1900).max(2100),
});

export const faqSchema = z.object({
  q: z.string().min(5),
  a: z.string().min(5),
});

/** Article frontmatter (spec §3.1). Any violation fails the build. */
export const articleFrontmatterSchema = z
  .object({
    title: z.string().min(5),
    /** Optional one-liner under the H1; falls back to `description`. */
    subtitle: z.string().optional(),
    seoTitle: z.string().min(5).max(60),
    description: z.string().min(140).max(160),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lowercase words separated by hyphens")
      .refine((s) => s !== "page", '"page" is reserved for /articles/page/N'),
    topic: z.enum(topicSlugs),
    tags: z.array(z.string().min(1)).default([]),
    /** The one search phrase this article targets (spec §5.5). The build warns where it's missing. */
    keyword: z.string().min(3).max(80),
    /** Related phrases worth covering naturally (e.g. "People also ask" questions). */
    secondaryKeywords: z.array(z.string().min(3).max(80)).max(10).default([]),
    author: z.string().min(1),
    reviewedBy: z.string().nullable().default(null),
    publishedAt: isoDate,
    updatedAt: isoDate,
    factCheckedAt: isoDate,
    youtubeId: z
      .string()
      .regex(/^[A-Za-z0-9_-]{11}$/, "an 11-character YouTube video id")
      .nullable()
      .default(null),
    videoDuration: z
      .string()
      .regex(/^PT(?:\d+H)?(?:\d+M)?(?:\d+S)?$/, "ISO 8601 duration, e.g. PT8M1S")
      .nullable()
      .default(null),
    heroImage: z.string().regex(/^\/images\/.+\.(webp|png|jpe?g|avif)$/),
    heroAlt: z.string().min(10),
    keyTakeaways: z.array(z.string().min(10)).min(3).max(5),
    tool: z.string().nullable().default(null),
    faq: z.array(faqSchema).default([]),
    sources: z.array(sourceSchema).min(1),
    /** Placeholder content: shows a banner and is kept out of search engines. */
    placeholder: z.boolean().default(false),
  })
  .superRefine((fm, ctx) => {
    if (fm.updatedAt < fm.publishedAt) {
      ctx.addIssue({ code: "custom", path: ["updatedAt"], message: "must not be before publishedAt" });
    }
    if (fm.youtubeId && !fm.videoDuration) {
      ctx.addIssue({ code: "custom", path: ["videoDuration"], message: "required when youtubeId is set" });
    }
  });

export type ArticleFrontmatter = z.infer<typeof articleFrontmatterSchema>;
export type Source = z.infer<typeof sourceSchema>;

export const authorSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  role: z.string().min(1),
  bio: z.string().min(20),
  avatar: z.string().nullable().default(null),
  focus: z.array(z.string()).default([]),
  links: z.object({ youtube: z.url().optional(), website: z.url().optional(), x: z.url().optional() }).default({}),
  placeholder: z.boolean().default(false),
});

export type Author = z.infer<typeof authorSchema>;

/** Frontmatter for static trust/legal pages in content/pages (spec §6). */
export const pageFrontmatterSchema = z.object({
  title: z.string().min(3),
  /** Shown under the H1. */
  intro: z.string().min(10),
  description: z.string().min(140).max(160),
  updatedAt: isoDate,
  /** Draft content (placeholder details or unreviewed legal text): banner + noindex. */
  placeholder: z.boolean().default(false),
  placeholderNote: z.string().optional(),
});

export type PageFrontmatter = z.infer<typeof pageFrontmatterSchema>;

/** One entry in the public corrections log (content/corrections.json). */
export const correctionSchema = z.object({
  date: isoDate,
  article: z.string().min(1),
  change: z.string().min(10),
});

export type Correction = z.infer<typeof correctionSchema>;

/** Topic hub (pillar page) content: content/topics/{slug}.mdx. The MDX body is the pillar intro. */
export const topicHubSchema = z.object({
  seoTitle: z.string().min(5).max(60),
  description: z.string().min(140).max(160),
  keyConcepts: z
    .array(z.object({ term: z.string().min(2), definition: z.string().min(20) }))
    .min(2)
    .max(8),
  tools: z.array(z.string()).default([]),
  placeholder: z.boolean().default(false),
});

export type TopicHub = z.infer<typeof topicHubSchema>;

/** Tool landing-page content: content/tools/{id}.json (the calculator itself is a React component). */
export const toolPageSchema = z.object({
  id: z.string().min(1),
  seoTitle: z.string().min(5).max(60),
  description: z.string().min(140).max(160),
  intro: z.string().min(40),
  howTo: z.array(z.string().min(10)).min(3).max(6),
  faq: z.array(faqSchema).min(2),
});

export type ToolPage = z.infer<typeof toolPageSchema>;

/** Glossary term: content/glossary/{slug}.mdx. The MDX body is the longer explanation. */
export const glossaryTermSchema = z.object({
  term: z.string().min(2),
  /** Spelled-out name for acronyms, e.g. "Annual percentage rate" for APR. */
  fullName: z.string().optional(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  topic: z.enum(topicSlugs),
  /** One or two plain sentences: the page's lead, its meta description and the auto-link tooltip. */
  definition: z.string().min(140).max(160),
  /** Other ways the term appears in text, for auto-linking (e.g. plurals, the spelled-out form). */
  aliases: z.array(z.string().min(2)).default([]),
  related: z.array(z.string()).default([]),
  updatedAt: isoDate,
});

export type GlossaryTerm = z.infer<typeof glossaryTermSchema>;
