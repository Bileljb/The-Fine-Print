import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ToolById } from "@/components/tools/ToolRenderer";
import { getTool } from "@/lib/tools";

/** Calculator embedded in an article. It never touches the article's URL; "Copy link" points to the tool page. */
export function Tool({ id }: { id: string }) {
  const tool = getTool(id);
  if (!tool) return null; // unknown ids already fail the build in lib/content/articles.ts
  return (
    <div className="my-8">
      <p className="mb-2 font-hand text-2xl text-navy">Try it with your numbers: {tool.name}</p>
      <ToolById id={id} headingLevel="h3" />
      <p className="mt-2 text-right text-sm">
        <Link href={`/tools/${tool.id}`} className="inline-flex items-center gap-1 font-semibold">
          Open the full {tool.name.toLowerCase()}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </p>
    </div>
  );
}
