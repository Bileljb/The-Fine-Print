import type { Metadata } from "next";
import { CalendarClock, CreditCard, PiggyBank, Repeat } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Mark } from "@/components/ui/Mark";
import { buildMetadata } from "@/lib/seo";
import { tools, type ToolId } from "@/lib/tools";

export const metadata: Metadata = buildMetadata({
  title: "Free Money Calculators",
  description:
    "Free calculators for credit card payoff, savings yield, subscriptions and buy now, pay later. They run in your browser and your numbers never leave your device.",
  path: "/tools",
});

const icons: Record<ToolId, React.ReactNode> = {
  "credit-card-payoff": <CreditCard aria-hidden className="size-7" />,
  "savings-yield": <PiggyBank aria-hidden className="size-7" />,
  "subscription-audit": <Repeat aria-hidden className="size-7" />,
  "bnpl-planner": <CalendarClock aria-hidden className="size-7" />,
};

export default function ToolsPage() {
  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Tools" }]} />
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        Free money <Mark>calculators</Mark>
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Try the ideas from our videos on your own numbers. Every tool shows its formula, runs in your browser, and never
        sends your numbers anywhere.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {tools.map((t) => (
          <li key={t.id}>
            <Card title={t.name} href={`/tools/${t.id}`} icon={icons[t.id]} headingLevel="h2" className="h-full">
              {t.blurb}
            </Card>
          </li>
        ))}
      </ul>
    </Container>
  );
}
