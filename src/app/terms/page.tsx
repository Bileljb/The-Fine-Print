import { TrustPage } from "@/components/trust/TrustPage";
import { pageMetadata } from "@/lib/content/pages";

export const metadata = pageMetadata("terms");

export default function TermsPage() {
  return <TrustPage slug="terms" />;
}
