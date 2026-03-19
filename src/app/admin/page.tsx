import { createClient } from "@/lib/supabase/server";
import { getDateRange } from "@/lib/admin/date-range";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Users, Package, DollarSign, TrendingUp, Heart, Caravan, Star } from "lucide-react";

export const metadata = { title: "Admin Overview" };

interface Props {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}

export default async function AdminOverviewPage({ searchParams }: Props) {
  const params = await searchParams;
  const { from, label } = getDateRange(params);
  const supabase = await createClient();
  const fromISO = from.toISOString();

  // KPI queries
  const [conversations, leads, listings, dealers, swipes, favorites, ratings] = await Promise.all([
    supabase.from("conversations").select("*", { count: "exact", head: true }).gte("created_at", fromISO),
    supabase.from("leads").select("*", { count: "exact", head: true }).gte("created_at", fromISO),
    supabase.from("listings").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("dealers").select("*", { count: "exact", head: true }).eq("subscription_status", "active"),
    supabase.from("swipes").select("*", { count: "exact", head: true }).gte("created_at", fromISO),
    supabase.from("favorites").select("*", { count: "exact", head: true }).gte("created_at", fromISO),
    supabase.from("conversation_ratings").select("*", { count: "exact", head: true }).gte("created_at", fromISO),
  ]);

  const kpis = [
    { label: "Conversations", value: conversations.count || 0, icon: MessageSquare, color: "text-blue-500" },
    { label: "Leads Generated", value: leads.count || 0, icon: Users, color: "text-green-500" },
    { label: "Active Listings", value: listings.count || 0, icon: Package, color: "text-purple-500" },
    { label: "Active Dealers", value: dealers.count || 0, icon: DollarSign, color: "text-orange-500" },
    { label: "Swipes", value: swipes.count || 0, icon: Heart, color: "text-pink-500" },
    { label: "Favorites", value: favorites.count || 0, icon: Star, color: "text-yellow-500" },
    { label: "Ratings", value: ratings.count || 0, icon: TrendingUp, color: "text-teal-500" },
    { label: "Platform", value: "Live", icon: Caravan, color: "text-primary" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Platform Overview</h1>
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">{kpi.label}</CardTitle>
              <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{typeof kpi.value === "number" ? kpi.value.toLocaleString() : kpi.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          Detailed charts and trend analysis will populate as the platform generates data.
          All metrics are live from your Supabase database.
        </CardContent>
      </Card>
    </div>
  );
}
