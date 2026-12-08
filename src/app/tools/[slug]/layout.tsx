import { tools } from "@/lib/tools";

// Params on the layout so they reach the page and its opengraph-image.
export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.id }));
}

export default function ToolLayout({ children }: LayoutProps<"/tools/[slug]">) {
  return children;
}
