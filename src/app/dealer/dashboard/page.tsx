import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Package, Users, Clock, TrendingUp } from "lucide-react";

export const metadata = { title: "Dealer Dashboard" };

export default async function DealerDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/signin");

  const { data: dealer } = await supabase
    .from("dealers")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!dealer) redirect("/dealer/signup");

  // Active listings count
  const { count: listingCount } = await supabase
    .from("listings")
    .select("*", { count: "exact", head: true })
    .eq("dealer_id", dealer.id)
    .eq("status", "active");

  // New leads this week
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { count: newLeadCount } = await supabase
    .from("leads")
    .select("*", { count: "exact", head: true })
    .eq("dealer_id", dealer.id)
    .eq("status", "new")
    .gte("created_at", weekAgo);

  // Recent leads
  const { data: recentLeads } = await supabase
    .from("leads")
    .select("id, status, outfitter_match_score, buyer_summary, created_at")
    .eq("dealer_id", dealer.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const conversionRate = dealer.total_leads > 0
    ? Math.round((dealer.total_conversions / dealer.total_leads) * 100)
    : 0;

  const statusColors: Record<string, string> = {
    new: "bg-blue-500/10 text-blue-700",
    viewed: "bg-yellow-500/10 text-yellow-700",
    contacted: "bg-orange-500/10 text-orange-700",
    converted: "bg-green-500/10 text-green-700",
    lost: "bg-gray-500/10 text-gray-600",
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Overview cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-3 py-4">
            <Package className="h-8 w-8 text-primary" />
            <div>
              <p className="text-2xl font-bold">{listingCount || 0}</p>
              <p className="text-xs text-muted-foreground">Active Listings</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 py-4">
            <Users className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-2xl font-bold">{newLeadCount || 0}</p>
              <p className="text-xs text-muted-foreground">New Leads (Week)</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 py-4">
            <Clock className="h-8 w-8 text-orange-500" />
            <div>
              <p className="text-2xl font-bold">{dealer.avg_response_time_hours ? `${dealer.avg_response_time_hours}h` : "N/A"}</p>
              <p className="text-xs text-muted-foreground">Avg Response Time</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 py-4">
            <TrendingUp className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-2xl font-bold">{conversionRate}%</p>
              <p className="text-xs text-muted-foreground">Conversion Rate</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Leads */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg">Recent Leads</CardTitle>
          <Button variant="ghost" size="sm" render={<Link href="/dealer/leads" />}>View All</Button>
        </CardHeader>
        <CardContent>
          {!recentLeads || recentLeads.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No leads yet. Make sure your listings are active and optimized!
            </p>
          ) : (
            <div className="space-y-3">
              {recentLeads.map((lead) => {
                const summary = lead.buyer_summary as Record<string, unknown>;
                return (
                  <Link key={lead.id} href={`/dealer/leads/${lead.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors">
                    <div>
                      <p className="text-sm font-medium">{String(summary?.name || "Anonymous Buyer")}</p>
                      <p className="text-xs text-muted-foreground">
                        {lead.outfitter_match_score && `${lead.outfitter_match_score}% match · `}
                        {new Date(lead.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={statusColors[lead.status] || ""} variant="secondary">
                      {lead.status}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="flex gap-3">
        <Button render={<Link href="/dealer/inventory/new" />}>Add Listing</Button>
        <Button variant="outline" render={<Link href="/dealer/leads" />}>View All Leads</Button>
      </div>
    </div>
  );
}
