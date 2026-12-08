import { Suspense } from "react";
import { ContactList, ContactOptions } from "@/components/trust/ContactOptions";
import { TrustPage } from "@/components/trust/TrustPage";
import { pageMetadata } from "@/lib/content/pages";

export const metadata = pageMetadata("contact");

export default function ContactPage() {
  return (
    <TrustPage slug="contact">
      {/* ?type=error&url=... pre-fills an error report; the static fallback works without JavaScript. */}
      <Suspense fallback={<ContactList />}>
        <ContactOptions />
      </Suspense>
    </TrustPage>
  );
}
