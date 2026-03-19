import Link from "next/link";
import { Caravan } from "lucide-react";
import { AuthButton } from "./auth-button";
import { MobileNav } from "./mobile-nav";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Caravan className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">RV Marketplace</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link
            href="/outfitter"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            RV Outfitter
          </Link>
          <Link
            href="/listings"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Browse RVs
          </Link>
          <Link
            href="/discover"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Discover
          </Link>
          <Link
            href="/tow-match"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Tow Match
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden md:block">
            <AuthButton />
          </div>
          <div className="md:hidden">
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
}
