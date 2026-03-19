import Link from "next/link";
import { Caravan } from "lucide-react";
import { AuthButton } from "./auth-button";
import { MobileNav } from "./mobile-nav";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-lg">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 group">
          <Caravan className="h-6 w-6 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            LotLink
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {[
            { href: "/outfitter", label: "RV Outfitter" },
            { href: "/listings", label: "Browse RVs" },
            { href: "/discover", label: "Discover" },
            { href: "/tow-match", label: "Tow Match" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3 py-2 text-sm font-medium text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-all"
            >
              {link.label}
            </Link>
          ))}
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
