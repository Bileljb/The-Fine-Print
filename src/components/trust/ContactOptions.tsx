"use client";

import { useSearchParams } from "next/navigation";
import { Lightbulb, Mail, MessageCircleQuestion, TriangleAlert } from "lucide-react";
import { site } from "@/lib/site";

function mailto(subject: string, body = "") {
  const params = new URLSearchParams({ subject, body });
  // URLSearchParams encodes spaces as "+", which mail apps show literally.
  return `mailto:${site.contactEmail}?${params.toString().replace(/\+/g, "%20")}`;
}

const ERROR_BODY = (url: string) => `Page: ${url}\n\nWhat's wrong:\n\n\nWhat it should say (a source helps):\n\n`;

/** Pre-fills an error report when arriving from an article's "Spotted an error?" link. */
export function ContactOptions() {
  const searchParams = useSearchParams();
  const isError = searchParams.get("type") === "error";
  const url = (searchParams.get("url") ?? "").slice(0, 300);
  return <ContactList errorUrl={isError ? url || "(paste the page link here)" : null} />;
}

/** Static version (Suspense fallback and no-JS). */
export function ContactList({ errorUrl = null }: { errorUrl?: string | null }) {
  const options = [
    {
      icon: <TriangleAlert aria-hidden className="size-6 text-alert" />,
      title: "Report an error",
      text: "Tell us what's wrong and, if you can, link a source.",
      href: mailto("Error report", ERROR_BODY(errorUrl ?? "(paste the page link here)")),
      highlight: errorUrl !== null,
    },
    {
      icon: <MessageCircleQuestion aria-hidden className="size-6 text-navy" />,
      title: "Ask a question",
      text: "About an article, a tool or one of our videos.",
      href: mailto("Question"),
      highlight: false,
    },
    {
      icon: <Lightbulb aria-hidden className="size-6 text-money" />,
      title: "Suggest a topic",
      text: "Which money product should we read the fine print on next?",
      href: mailto("Topic idea"),
      highlight: false,
    },
  ];

  return (
    <div className="mt-8 space-y-6">
      <ul className="grid gap-3">
        {options.map((o) => (
          <li key={o.title}>
            <a
              href={o.href}
              className={`flex items-start gap-4 rounded-card border bg-surface p-5 no-underline hover:border-navy ${
                o.highlight ? "border-2 border-alert" : "border-border"
              }`}
            >
              {o.icon}
              <span>
                <span className="block font-bold text-ink">{o.title}</span>
                <span className="block text-base text-muted">{o.text}</span>
                {o.highlight && errorUrl && (
                  <span className="mt-2 block text-sm break-all text-ink">Page: {errorUrl}</span>
                )}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap items-center gap-2 text-ink">
        <Mail aria-hidden className="size-5 text-navy" />
        Or write to us directly at{" "}
        <a href={`mailto:${site.contactEmail}`} className="font-semibold">
          {site.contactEmail}
        </a>
      </p>
    </div>
  );
}
