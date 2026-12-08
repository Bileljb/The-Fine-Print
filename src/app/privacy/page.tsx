import { TrustPage } from "@/components/trust/TrustPage";
import { pageMetadata } from "@/lib/content/pages";

export const metadata = pageMetadata("privacy");

export default function PrivacyPage() {
  return <TrustPage slug="privacy" />;
}
