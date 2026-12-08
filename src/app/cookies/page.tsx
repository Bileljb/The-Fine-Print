import { TrustPage } from "@/components/trust/TrustPage";
import { pageMetadata } from "@/lib/content/pages";

export const metadata = pageMetadata("cookies");

export default function CookiesPage() {
  return <TrustPage slug="cookies" />;
}
