import { TrustPage } from "@/components/trust/TrustPage";
import { pageMetadata } from "@/lib/content/pages";

export const metadata = pageMetadata("about");

export default function AboutPage() {
  return <TrustPage slug="about" />;
}
