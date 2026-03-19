"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu } from "lucide-react";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string>("buyer");
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        if (profile) setRole(profile.role);
      }
    };

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    trackEvent("user_signed_out");
    setOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-muted transition-colors">
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle menu</span>
      </SheetTrigger>
      <SheetContent side="right" className="w-[300px]">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-4 mt-6">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            Browse RVs
          </Link>
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            Sell Your RV
          </Link>

          <Separator />

          {user ? (
            <>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                My Profile
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                My Favorites
              </Link>
              {(role === "dealer" || role === "admin") && (
                <Link
                  href="/dashboard/dealer"
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium hover:text-primary transition-colors"
                >
                  Dealer Dashboard
                </Link>
              )}
              {role === "admin" && (
                <Link
                  href="/dashboard/admin"
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium hover:text-primary transition-colors"
                >
                  Admin Dashboard
                </Link>
              )}
              <Separator />
              <Button variant="outline" onClick={handleSignOut}>
                Sign Out
              </Button>
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <Button render={<Link href="/auth/signin" onClick={() => setOpen(false)} />}>
                Sign In
              </Button>
              <Button variant="outline" render={<Link href="/auth/signup" onClick={() => setOpen(false)} />}>
                Sign Up
              </Button>
            </div>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
