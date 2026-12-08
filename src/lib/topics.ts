export const topics = [
  {
    slug: "banking",
    title: "Banking",
    blurb: "Where the interest on your savings really goes.",
  },
  {
    slug: "credit-cards",
    title: "Credit cards",
    blurb: "Interest, fees and the minimum payment trap.",
  },
  {
    slug: "debt",
    title: "Debt & BNPL",
    blurb: "Buy now, pay later, and what “later” costs.",
  },
  {
    slug: "subscriptions",
    title: "Subscriptions",
    blurb: "Free trials, auto-renewals and the forgotten $15.",
  },
  {
    slug: "saving",
    title: "Saving",
    blurb: "Simple ways to keep more of what you earn.",
  },
  {
    slug: "spending-psychology",
    title: "Spending psychology",
    blurb: "The tricks that make spending feel painless.",
  },
  {
    slug: "auto-loans",
    title: "Auto loans",
    blurb: "Dealer financing, loan terms and the true cost of a car.",
  },
  {
    slug: "insurance",
    title: "Insurance",
    blurb: "Premiums, deductibles and what your policy really covers.",
  },
  {
    slug: "investing",
    title: "Investing",
    blurb: "Fees, compounding and who really profits from your portfolio.",
  },
] as const;

export type TopicSlug = (typeof topics)[number]["slug"];
export type Topic = (typeof topics)[number];

export const topicSlugs = topics.map((t) => t.slug) as [TopicSlug, ...TopicSlug[]];

export function getTopic(slug: TopicSlug): Topic {
  return topics.find((t) => t.slug === slug)!;
}
