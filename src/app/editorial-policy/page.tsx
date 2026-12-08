import { TrustPage } from "@/components/trust/TrustPage";
import { pageMetadata } from "@/lib/content/pages";

export const metadata = pageMetadata("editorial-policy");

export default function EditorialPolicyPage() {
  return <TrustPage slug="editorial-policy" />;
}
