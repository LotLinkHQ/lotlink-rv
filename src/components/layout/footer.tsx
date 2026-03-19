import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-slate-950/50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} LotLink. All rights reserved.
          </p>
          <nav className="flex items-center gap-6">
            {["About", "Contact", "Privacy Policy", "Terms of Service"].map((item) => (
              <Link
                key={item}
                href="/"
                className="text-sm text-slate-500 hover:text-slate-300 transition-colors"
              >
                {item}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
