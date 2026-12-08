import { Suspense } from "react";
import { SearchDialog } from "@/components/search/SearchDialog";
import { Button } from "@/components/ui/Button";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { NavLinks, NavList } from "./NavLinks";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <div className="relative mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav aria-label="Main" className="hidden md:block">
          <Suspense fallback={<NavList layout="row" />}>
            <NavLinks layout="row" />
          </Suspense>
        </nav>

        <div className="flex items-center gap-1 md:gap-3">
          <SearchDialog />
          <Button href="/newsletter" size="sm" className="hidden md:inline-flex">
            Newsletter
          </Button>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
