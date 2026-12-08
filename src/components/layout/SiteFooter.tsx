import Link from "next/link";
import { footerNav, site } from "@/lib/site";
import { Logo } from "./Logo";
import { YouTubeIcon } from "./YouTubeIcon";

export function SiteFooter() {
  return (
    <footer className="on-dark mt-auto bg-navy-700 text-paper">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="space-y-4">
            <Logo onDark />
            <p className="max-w-xs text-base text-paper">{site.tagline}</p>
            <a
              href={site.youtubeUrl}
              rel="noopener"
              target="_blank"
              className="inline-flex items-center gap-2 font-semibold text-paper no-underline hover:underline"
            >
              <YouTubeIcon className="size-6" />
              Watch on YouTube
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>

          {footerNav.map((group) => (
            <nav key={group.heading} aria-labelledby={`footer-${group.heading}`}>
              <h2 id={`footer-${group.heading}`} className="mb-3 font-hand text-xl text-highlight">
                {group.heading}
              </h2>
              <ul className="space-y-2 text-base">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-paper no-underline hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 border-t border-paper/20 pt-6 text-sm text-paper">
          <p className="max-w-3xl">{site.disclaimer}</p>
          <p className="mt-3">
            © {site.name}.{" "}
            <Link href="/newsletter" className="text-paper">
              Get one money tip a week
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
