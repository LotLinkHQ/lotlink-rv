import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Package, Users, BarChart3, Settings } from "lucide-react";

const NAV_ITEMS = [
  { href: "/dealer/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dealer/inventory", label: "Inventory", icon: Package },
  { href: "/dealer/leads", label: "Leads", icon: Users },
  { href: "/dealer/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dealer/settings", label: "Settings", icon: Settings },
];

export default async function DealerLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/signin?redirect=/dealer/dashboard");

  const { data: dealer } = await supabase
    .from("dealers")
    .select("business_name, subscription_status")
    .eq("user_id", user.id)
    .single();

  if (!dealer) redirect("/dealer/signup");

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="hidden md:flex w-56 border-r flex-col bg-muted/30">
        <div className="p-4 border-b">
          <p className="font-semibold text-sm truncate">{dealer.business_name}</p>
          <p className="text-xs text-muted-foreground capitalize">{dealer.subscription_status}</p>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
