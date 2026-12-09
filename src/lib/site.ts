/**
 * Site-wide settings. Values marked TODO must be filled in by the owner
 * before launch (see FINE_PRINT_WEBSITE_SPEC.md).
 */
export const site = {
  name: "The Fine Print",
  tagline: "How money really works, in simple drawings.",
  mission: "We read the fine print so you don't have to.",
  // TODO(owner): replace with the real domain once purchased.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  // TODO(owner): replace with the real channel URL.
  youtubeUrl: "https://www.youtube.com/@TheFinePrintDrawnn",
  // TODO(owner): replace with a real inbox on the site's domain.
  contactEmail: "hello@example.com",
  disclaimer:
    "The Fine Print publishes educational content, not financial advice. Rates and terms change. Always check the details for your own situation.",
} as const;

export type NavItem = { href: string; label: string };

export const mainNav: NavItem[] = [
  { href: "/articles", label: "Articles" },
  { href: "/tools", label: "Tools" },
  { href: "/topics", label: "Topics" },
  { href: "/videos", label: "Videos" },
  { href: "/about", label: "About" },
];

export const footerNav: { heading: string; items: NavItem[] }[] = [
  {
    heading: "Read",
    items: [
      { href: "/articles", label: "Articles" },
      { href: "/tools", label: "Tools" },
      { href: "/glossary", label: "Glossary" },
      { href: "/videos", label: "Videos" },
    ],
  },
  {
    heading: "Trust",
    items: [
      { href: "/about", label: "About" },
      { href: "/editorial-policy", label: "Editorial policy" },
      { href: "/corrections", label: "Corrections" },
      { href: "/how-we-make-money", label: "How we make money" },
    ],
  },
  {
    heading: "Legal",
    items: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/cookies", label: "Cookies" },
      { href: "/contact", label: "Contact" },
    ],
  },
];
