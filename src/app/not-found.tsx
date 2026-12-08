import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Mark } from "@/components/ui/Mark";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <Container className="py-20 text-center sm:py-28">
      <p className="font-hand text-7xl text-navy" aria-hidden>
        404
      </p>
      <h1 className="mt-4 text-3xl font-bold text-ink sm:text-4xl">
        This page is <Mark>not in the fine print</Mark>
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-muted">
        The link may be old, or the page may have moved. Try one of these instead.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button href="/">Go to the homepage</Button>
        <Button href="/articles" variant="secondary">
          Browse articles
        </Button>
      </div>
    </Container>
  );
}
