export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    // Everything public is crawlable; pages that shouldn't be indexed say so with a robots meta tag,
    // which crawlers can only see if they're allowed to fetch the page.
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
