# The Fine Print — Website Build Spec (for Claude Code)

> **What this is:** the complete plan for the companion website of the YouTube channel **The Fine Print** ("how money really works, in simple drawings").
> Build it **phase by phase**. Finish and verify each phase (acceptance criteria) before starting the next.
> **Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS + MDX. **Budget:** $0 except the domain (~$10–15/year).

---

## 0. Context Claude Code must understand first

### 0.1 The brand
- **Channel:** The Fine Print, a faceless YouTube channel explaining how banks, card companies, apps and stores make money from people, then how to beat them.
- **Visual identity:** hand-drawn doodle style (stick figures, wobbly lines, yellow highlighter on key words) on warm off-white "paper".
- **Audience:** US adults aged 20–45 who feel confused or cheated by money products. Not finance experts. Mostly on mobile.
- **Tone:** clear, calm, a bit witty, never preachy. Plain English. Short sentences.

### 0.2 The core promise: why this site exists
Every YouTube video gets a **companion article** that goes deeper than the video:
1. **Every source**, linked, with the year.
2. **Our own calculations**, shown step by step.
3. **An interactive tool** (a calculator, checklist or tracker) the reader can use on their own numbers.
4. **The video embedded**, plus a summary for people who prefer reading.

### 0.3 Why trust is the #1 requirement (YMYL)
Personal finance is a "Your Money or Your Life" (YMYL) topic, and Google holds it to higher quality standards. The site must visibly show **E-E-A-T** (experience, expertise, authoritativeness, trust):
- named authorship and a real About page
- a published **editorial policy**, a **corrections policy** and a **"how we make money"** disclosure
- primary sources on every claim
- "last updated" and "fact-checked" dates on every article
- HTTPS, privacy policy, terms and contact information

Industry reports say top-ranking finance pages increasingly show named authors with credentials. **Anonymous content is a liability.** The author byline will be the site owner, under his real name or a consistent pen name (owner's choice), with an **honest** bio: no fake credentials, ever. A "Reviewed by" credit can be added later if a qualified reviewer (for example a CFP) is ever brought in.

### 0.4 What competitors do (and how we differ)
Competitors studied: NerdWallet, Bankrate, Investopedia, plus creator-led sites such as Money with Katie and I Will Teach You To Be Rich.

| What they do well (copy the pattern) | Where they're weak (our opening) |
|---|---|
| Author + reviewer bylines, "updated" dates, editorial guidelines page | Dense, corporate, wall-of-text design |
| Calculators get huge search traffic | Calculators feel generic and ad-cluttered |
| Glossaries (Investopedia) capture "what is X" searches | Heavy affiliate bias ("best credit cards" lists everywhere) |
| Newsletters build loyal audiences | No personality, no video-first storytelling |
| Comparison tables | Rarely show their own math or primary sources inline |

**Our position:** "The friendly investigator." Doodle-style visuals, video-first, our own math shown, primary sources inline, no affiliate clutter at the start, and fast, clean pages.

---

## 1. Design system

### 1.1 Color palette ("Trust on Paper")
Calm navy for authority, warm paper for comfort, highlighter yellow as the brand signature, plus green and red used **only** for meaning (good vs costly).

| Token | Hex | Use |
|---|---|---|
| `--paper` | `#FAF8F3` | Page background (warm off-white, matches the videos) |
| `--surface` | `#FFFFFF` | Cards, calculators, tables |
| `--ink` | `#1A1F2B` | Body text and headings |
| `--navy` | `#16324F` | Primary brand color: header, buttons, links |
| `--navy-700` | `#0F2439` | Button hover, footer background |
| `--highlight` | `#FFE066` | Highlighter **behind** key words, badges. Never as a text color. |
| `--money` | `#1F7A4C` | Positive values ("you save $400"), success states |
| `--alert` | `#C0392B` | Costs, fees, warnings ("you pay $219") |
| `--muted` | `#5B6170` | Secondary text, captions, metadata |
| `--border` | `#E6E1D6` | Dividers, card borders |
| `--sky` | `#E8F1FA` | Info boxes ("Key takeaway", "Sources") |

Rules:
- Text contrast must meet **WCAG AA** (≥ 4.5:1 for body text). Verify every pair with a contrast checker in Phase 1.
- Red and green always come with a sign or label (+/−, "save" or "cost"), never color alone, for color-blind users.
- **Dark mode is optional, Phase 8+.** Light mode first, because paper is the brand.

### 1.2 Typography
- **UI and body:** `Inter` (via `next/font`, self-hosted, `display: swap`). Body size 18px on desktop, 17px on mobile, line height 1.65, max line width about 70 characters.
- **Brand accent only:** `Patrick Hand`, the same hand-drawn font as the videos. Use it for the logo wordmark, highlighted callouts and calculator result numbers. **Never** for body text.
- **Numbers:** tabular figures (`font-variant-numeric: tabular-nums`) in tables and calculators.

### 1.3 Visual language
- A doodle illustration on every article hero, exported from the video (PNG/WebP, 1200×630, also used as the social image).
- The highlighter effect as a reusable `<Mark>` component: a slightly skewed yellow background behind text.
- Rounded corners (12px), soft borders, no heavy shadows. Plenty of whitespace.
- Icons: Lucide, stroke style.

### 1.4 Accessibility (non-negotiable)
- Semantic HTML, one `h1` per page, logical heading order.
- All calculators fully keyboard-operable, with labeled inputs and `aria-live` results.
- Alt text on every image. Captions are available on the embedded videos.
- Respect `prefers-reduced-motion`.

---

## 2. Information architecture and URLs

```
/                                   Home
/articles                           All articles (paginated, filter by topic)
/articles/[slug]                    Article (companion to a video)
/topics/[topic]                     Topic hub pages (pillar pages)
    banking | credit-cards | debt | subscriptions | saving | spending-psychology
/tools                              All calculators
/tools/[tool-slug]                  Individual calculator page (SEO landing page)
/glossary                           Money terms A–Z
/glossary/[term]                    One term (short, clear, links to articles)
/videos                             All videos (grid, links to article)
/newsletter                         Newsletter signup + what you get
/about                              Who we are, mission, the author
/author/[name]                      Author page (bio, all articles)
/editorial-policy                   How we research, source, fact-check, use AI
/corrections                        Corrections policy + log of corrections
/how-we-make-money                  Monetization disclosure
/contact                            Contact form (or email)
/privacy  /terms  /cookies          Legal
/sitemap.xml  /robots.txt  /feed.xml  /llms.txt
```

**URL rules:** lowercase, hyphens, short, keyword-first, no dates in URLs (for example `/articles/how-banks-make-money`). Never change a published slug. If one must change, add a 301 redirect in `next.config`.

---

## 3. Content model

### 3.1 Article frontmatter (MDX, validated with Zod at build time)
```yaml
title: "How Banks Make Money From Your Money"
seoTitle: "How Banks Make Money From Your Money (2026 Explained)"  # ≤ 60 chars
description: "Your bank pays ~0.4% and lends at 6–20%. Here's the spread, the fees, and 5 ways to make banks work for you."  # 140–160 chars
slug: "how-banks-make-money"
topic: "banking"
tags: ["savings", "overdraft", "fdic"]
author: "bilel"            # key into /content/authors
reviewedBy: null           # optional, later
publishedAt: "2026-12-05"
updatedAt: "2026-12-05"
factCheckedAt: "2026-12-05"
youtubeId: "xxxxxxxxxxx"
videoDuration: "PT8M1S"    # ISO 8601, for VideoObject schema
heroImage: "/images/articles/how-banks-make-money/hero.webp"
heroAlt: "Stick figure handing $1,000 to a bank and getting one coin back"
keyTakeaways:
  - "The average US savings account pays ~0.4% (FDIC, Nov 2026)."
  - "Banks earn a ~3.3% net interest margin on deposits they lend out."
  - "Moving savings to a high-yield account can earn ~10x more."
tool: "savings-yield"      # optional, links an embedded calculator
faq:
  - q: "Is my money safe in an online bank?"
    a: "If the bank is FDIC-insured, deposits are covered up to $250,000 per depositor, per bank, per ownership category."
sources:
  - label: "FDIC — National Rates and Rate Caps"
    url: "https://www.fdic.gov/..."
    year: 2026
```

### 3.2 Article page layout (top to bottom)
1. Breadcrumbs (Home › Topic › Article)
2. H1 title, then a one-line subtitle
3. **Byline bar:** author (linked), "Fact-checked {date}", "Updated {date}", reading time
4. Hero doodle image
5. **Key takeaways** box (3–5 bullets, `--sky` background)
6. **Embedded video:** lite YouTube facade (no heavy iframe until clicked)
7. Table of contents (sticky on desktop, collapsible on mobile)
8. Article body (MDX), with these components:
   - `<Mark>`: highlighter
   - `<Stat value="$12B" label="Overdraft & NSF fees, 2025" source="NCLC" />`: a big number with an inline source
   - `<Callout type="tip|warning|math">`
   - `<MathBreakdown>`: our own calculations shown step by step
   - `<Compare>`: a two-column "you think vs you pay" comparison
   - `<Tool id="..." />`: embedded calculator
   - `<Footnote>`: numbered source references
9. **FAQ** section (also emitted as FAQPage schema)
10. **Sources** list: numbered, linked, each with its year
11. "Not financial advice" disclaimer box, linking to the editorial policy
12. Newsletter signup (inline)
13. Related articles (same topic) and the next video
14. A "Spotted an error? Tell us" link to the contact page, pre-filled with the article URL

### 3.3 Content storage
- Articles: `/content/articles/*.mdx`
- Authors: `/content/authors/*.json`
- Glossary: `/content/glossary/*.mdx`
- Tools: React components in `/components/tools/`, plus metadata in `/content/tools/*.json`
- No database and no CMS. Everything goes through git, so it's free, versioned and simple.

---

## 4. Calculators and tools (our main differentiator)
Each tool gets **its own page**, `/tools/[slug]`, which acts as an SEO landing page: an explanation, how to use it, the formula shown openly, an FAQ, related articles and a link to the video. The same tool can also be embedded inside articles.

Rules for all tools:
- 100% client-side. No data is stored or sent. Show "Your numbers never leave your device."
- Show the formula and the assumptions ("Assumes a fixed APR, compounded monthly").
- Results use plain words plus a big number in Patrick Hand, with `--money` or `--alert` coloring.
- Shareable via URL query parameters (`?balance=5000&apr=20`). Inputs are never saved to a server.
- Unit-tested math (Vitest), including edge cases (0% APR, a payment smaller than the interest, and so on).

| Phase | Tool | Linked video |
|---|---|---|
| 5 | **Credit Card Payoff Calculator**: minimum payment vs fixed payment. Shows months, total interest and a chart. Flags when the payment doesn't cover the interest. | Credit cards |
| 5 | **Savings Yield Calculator**: your rate vs a high-yield rate, over 1, 5 and 10 years. | Banks |
| 5 | **Subscription Audit Tool**: list your subscriptions to get monthly and yearly totals, "would you sign up today?" toggles and savings found. Optionally saved in **localStorage only**. | Subscriptions |
| 5 | **BNPL Payment Planner**: add pay-in-4 plans to see a calendar of upcoming payments and a total owed (the "stacking" view). | Buy now, pay later |
| Later | Overdraft fee cost estimator, rewards card break-even calculator, emergency fund calculator, debt avalanche vs snowball planner | Future videos |

---

## 5. Technical SEO checklist

### 5.1 Rendering and performance
- All content pages are **statically generated** (SSG) at build time. Tools are client components inside static pages.
- **Core Web Vitals targets (mobile):** LCP < 2.0s, INP < 200ms, CLS < 0.05. Lighthouse SEO and Accessibility = 100, Performance ≥ 95.
- `next/image` for all images (WebP/AVIF, explicit sizes, lazy-loaded below the fold).
- `next/font` for fonts (no layout shift).
- YouTube embeds via a **lite facade** that loads a thumbnail first and the iframe on click.
- No heavy client JavaScript on article pages except the tools.

### 5.2 Metadata (Next.js Metadata API, `generateMetadata`)
- A unique `title` (≤ 60 characters) and `description` (140–160 characters) per page.
- A canonical URL on every page (`alternates.canonical`).
- Open Graph and Twitter cards. **OG images generated** with `next/og` (`ImageResponse`): doodle hero, title in Patrick Hand, highlighter accent and a brand footer.
- `robots`: index everything public. `noindex` on search results pages, the 404 page and preview drafts.

### 5.3 Structured data (JSON-LD, one component per type)
- `Organization` (site-wide): name, logo, `sameAs` links to the YouTube channel and social profiles.
- `WebSite` with `SearchAction` (if site search exists).
- `Article` (or `BlogPosting`): headline, author (`Person` with `url` to the author page), `datePublished`, `dateModified`, image, publisher.
- `VideoObject` on articles with a video: `name`, `description`, `thumbnailUrl`, `uploadDate`, `duration`, `embedUrl`.
- `FAQPage` from frontmatter FAQs.
- `BreadcrumbList` on every inner page.
- `Person` on author pages.
- `SoftwareApplication` or `WebApplication` on tool pages (`applicationCategory: FinanceApplication`, free).
- `DefinedTerm` on glossary pages.
- Validate everything with Google's Rich Results Test in Phase 4.

### 5.4 Crawl and index
- `app/sitemap.ts` covering articles, topics, tools, glossary and static pages, each with `lastModified` taken from `updatedAt`.
- `app/robots.ts` that points to the sitemap.
- An RSS feed at `/feed.xml` (articles).
- `/llms.txt`: a short site summary plus links to key pages, to help AI search engines understand the site.
- Submit to **Google Search Console** and **Bing Webmaster Tools**.

### 5.5 On-page and internal linking (topic clusters)
- Each **topic hub** (`/topics/banking`) is a pillar page: an intro, the key concepts, links to every article and tool in the topic, and the relevant glossary terms.
- Every article links to its topic hub, 2–4 related articles, its tool, and the glossary terms used (the first mention only).
- Descriptive anchor text (never "click here").
- One target keyword per article. Use it in the title, H1, first paragraph, one H2, the URL and the meta description. Write naturally, never stuff keywords.

### 5.6 Keyword strategy (starting clusters)
- **Banking:** how banks make money, high yield savings vs regular savings, overdraft fees explained, is my money safe in a bank, FDIC insurance limit
- **Credit cards:** how credit card companies make money, minimum payment trap, credit card interest calculator, is a rewards card worth it, interchange fee explained
- **BNPL:** how does Klarna make money, is buy now pay later bad, BNPL late fees, BNPL and credit score
- **Subscriptions:** how to cancel subscriptions, free trial trap, subscription audit, how much do I spend on subscriptions

Research volumes with free tools: Google Search Console (after launch), Google Trends, "People also ask" and autocomplete, and the free tiers of keyword tools.

---

## 6. Trust and E-E-A-T pages (required before launch)
| Page | Must contain |
|---|---|
| `/about` | Mission ("we read the fine print so you don't have to"), who runs the site (real name or a consistent pen name, honest background), why we started, link to YouTube, contact |
| `/author/[name]` | Photo or doodle avatar, honest bio, areas of focus, all articles, social links |
| `/editorial-policy` | How topics are chosen, **primary sources only for key numbers**, how calculations are checked, update schedule (review every article at least every 6 months), independence (no company pays for coverage), **AI use disclosure** (see below) |
| `/corrections` | How to report errors, how fast we fix them, and a **public log** of corrections (date, article, what changed) |
| `/how-we-make-money` | Today: YouTube ads only. Future: any affiliate links will always be labeled and never change our conclusions. |
| `/privacy` `/terms` `/cookies` | Plain-English versions: what analytics we use, the newsletter provider, no selling of data |
| `/contact` | A simple form or email, plus an "error report" option |

**AI use disclosure** (honest and short): "We use AI tools to help with research, drafting, narration and illustrations. Every article is checked by a human editor, every number is checked against its primary source, and we're responsible for everything we publish."

**Site-wide footer disclaimer:** "The Fine Print publishes educational content, not financial advice. Rates and terms change. Always check the details for your own situation."

---

## 7. Newsletter and lead magnet
- Use a free tier of an email service (for example MailerLite, Buttondown or Kit). Pick one with a free plan that allows embedded forms and double opt-in. Check the current free-tier limits before choosing.
- **Lead magnet (free download):** "The Fine Print Money Audit": a one-page PDF checklist covering subscriptions, bank fees, card APR, savings rate and BNPL plans.
- Signup placements:
  - inline after the article
  - at the end of each tool's results ("Get the full audit checklist")
  - the `/newsletter` page
  - the footer
- Never use pop-ups on page load. An exit-intent prompt on desktop is allowed, but only once per visitor.
- Weekly email: the new video, the article, one surprising number and one action.

---

## 8. Analytics and monitoring (free, privacy-friendly)
- **Cloudflare Web Analytics** or **Vercel Web Analytics** (free tier), or self-hosted Umami. Pick one that needs **no cookie banner**.
- Google Search Console (queries, indexing, Core Web Vitals) and Bing Webmaster Tools.
- Track these events:
  - tool used (calculation completed)
  - newsletter signup
  - video play
  - outbound clicks on sources

---

## 9. Hosting, repo and deployment
- **Hosting:** Vercel (Hobby) or Cloudflare Pages, both free for a static and SSG site. Check the current free-tier terms. If the site will carry affiliate links or ads, confirm the plan allows commercial use, or choose Cloudflare Pages.
- **Domain:** the owner buys it, for example `thefineprint...`. Check availability. Use HTTPS only and redirect `www` to the apex domain (or the reverse).
- **Repo:** GitHub, with Prettier, ESLint, TypeScript strict mode and Husky pre-commit (lint plus typecheck).
- **CI:** build, typecheck and tests on every push. Preview deploys on pull requests.

---

## 10. Build phases

### Phase 1 — Foundation
- [x] `create-next-app` on the latest Next.js 16, with TypeScript, Tailwind, App Router and `src/` directory
- [x] Design tokens (section 1.1) as CSS variables plus Tailwind theme
- [x] Fonts via `next/font` (Inter, Patrick Hand)
- [x] Layout: header (logo wordmark, nav: Articles, Tools, Topics, Videos, About; a Newsletter button), footer (disclaimer, legal links, YouTube link)
- [x] Base components: `Mark`, `Button`, `Card`, `Callout`, `Stat`, `Container`, `Breadcrumbs`
- [x] Mobile-first responsive design, plus a 404 page
- **Done when:** Lighthouse is 100 on accessibility, contrast checks pass and the site deploys to the free host.
- **Status (2026-12-02):** Lighthouse accessibility is 100 and contrast checks pass. Still to do: deploy to the free host, which needs the owner's account.

### Phase 2 — Content engine
- [x] MDX pipeline (`@next/mdx` or `next-mdx-remote`), plus Zod frontmatter validation that fails the build on errors
- [x] Article page with the full layout from section 3.2
- [x] Lite YouTube embed component
- [x] Table of contents, reading time, related articles
- [x] Sources list and numbered footnotes
- [x] `/articles` list with topic filter and pagination
- [x] **Import the first 4 articles**, one per existing video: credit cards, buy now pay later, banks, subscriptions
- **Done when:** all 4 articles render and validate, and they look good on mobile.
- **Status (2026-12-02):** All 4 articles render, validate and work on mobile, but they are placeholders (`placeholder: true`) until the real scripts and sources are added.

### Phase 3 — Trust pages
- [x] About, author page, editorial policy (with the AI disclosure), corrections (with the log), how we make money, privacy, terms, cookies, contact
- [x] Byline bar with fact-checked and updated dates on every article
- [x] Site-wide disclaimer
- **Done when:** every article links to the author page and the editorial policy, and all legal pages are live.

### Phase 4 — Technical SEO
- [x] `generateMetadata` on all routes, canonicals, OG and Twitter
- [x] Dynamic OG images with `next/og`
- [x] JSON-LD components: Organization, Article, VideoObject, FAQPage, BreadcrumbList, Person
- [x] `sitemap.ts`, `robots.ts`, `/feed.xml`, `/llms.txt`
- [x] Topic hub pages with internal linking
- [x] Redirect map support in `next.config`
- **Done when:** the Rich Results Test passes for Article, Video, FAQ and Breadcrumb, the sitemap validates and Lighthouse SEO is 100.
- **Status (2026-12-02):** Lighthouse SEO is 100 on every indexable page and the sitemap validates. Still to do: the Rich Results Test, which needs the live site.

### Phase 5 — Tools
- [x] Shared tool shell: inputs, results, formula disclosure, privacy note, share via URL
- [x] Credit Card Payoff, Savings Yield, Subscription Audit and BNPL Planner (section 4)
- [x] Vitest unit tests for all the math
- [x] `/tools` index and the individual tool pages, with WebApplication schema
- [x] Embed each tool in its matching article
- **Done when:** tests pass, the tools work by keyboard only, and results update live with `aria-live`.

### Phase 6 — Newsletter and lead magnet
- [ ] Integrate the email provider (embedded form or API route), with double opt-in
- [ ] `/newsletter` page and the signup placements from section 7
- [ ] Money Audit PDF delivered after confirmation
- **Done when:** a test signup receives the confirmation and the PDF.

### Phase 7 — Glossary, videos, search
- [x] Glossary with 30+ terms to start (APR, APY, interchange, overdraft, NSF, grace period, deferred interest, FDIC, net interest margin, and more)
- [x] Automatic linking from article text to glossary terms (first mention)
- [x] `/videos` grid
- [x] Site search, client-side (for example Pagefind or Fuse.js)
- **Done when:** glossary pages are indexed in the sitemap and search returns articles, tools and terms.
- **Status (2026-12-02):** Done. 40 glossary terms are in the sitemap, and search returns articles, tools and terms. Phase 6 was skipped for now, so `/newsletter` is still a broken link.

### Phase 8 — Launch, then measure
- [ ] Analytics installed, plus Search Console and Bing verified
- [ ] Final checks: broken links, 404s, mobile layout, Core Web Vitals, every source link working
- [ ] Add the article link to every YouTube video description, and pin a comment with the tool link
- [ ] Optional: dark mode
- **Done when:** the site is live on the domain, indexed and receiving its first Search Console data.
- **Status (2026-12-02):** Local pre-launch checks were run on the production build.
  - Every internal link returns 200 except `/newsletter`, which is waiting on Phase 6.
  - Unknown URLs return 404 with noindex.
  - All 54 crawlable pages fit at 360px with no horizontal scroll and no console errors.
  - The source links resolve. ftc.gov returns 403 to bots but works in a browser.
  - Still to do: the Core Web Vitals and Lighthouse run, and the same checks again on the live domain.

### Phase 9 — Later (only when there's traffic)
- Affiliate partnerships, always labeled, never changing our conclusions.
- Display ads, only once traffic meets the ad network's requirements, and keep them light.
- More tools, comparison tables (for example "Overdraft fees at the 10 biggest US banks", built from each bank's fee schedule), and a yearly "State of the Fine Print" data report.
- A "Reviewed by" expert, if a credentialed reviewer joins.

---

## 11. The workflow for every new video
1. A video is produced, with script, sources and calculations.
2. Create `/content/articles/{slug}.mdx` from the script:
   - expand it (more detail, the full math, FAQ)
   - add key takeaways, sources with years, and the tool embed if relevant
3. Export the hero doodle from the video, so the OG image is generated automatically.
4. Publish the article **the same day** the video goes live.
5. The YouTube description links to the article as the first line. The article embeds the video.
6. Update the topic hub and any related articles (internal links).
7. Every 6 months, re-check the numbers, update `updatedAt` and `factCheckedAt`, and log any changes on `/corrections`.

---

## 12. Non-goals (do not build)
- No user accounts or logins, no comments system (YouTube handles discussion) and no database.
- No pop-ups on page load, no autoplay video and no heavy tracking or cookie walls.
- No AI-generated filler pages, no thin "best X" listicles and no fake reviews or credentials.
- No storing of anything a user types into calculators.

---

## 13. Definition of "done" for the whole site
- Fast (Core Web Vitals green on mobile), accessible (AA) and fully indexed.
- Every article has sources with years, our own math, a tool or practical action, the embedded video and its trust signals.
- The trust pages are live, honest and linked from every article.
- Running cost is $0 plus the domain.
