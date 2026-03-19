import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/signin");

  const { data: dealer } = await supabase
    .from("dealers")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!dealer) redirect("/dealer/signup");

  if (dealer.subscription_tier === "basic") {
    return (
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            <Badge variant="secondary">Professional Feature</Badge>
            <h2 className="text-xl font-semibold">Upgrade to see analytics</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Analytics including lead trends, conversion rates, response time tracking,
              and listing performance are available on Professional and Enterprise plans.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fetch analytics data
  const { count: totalLeads } = await supabase
    .from("leads")
    .select("*", { count: "exact", head: true })
    .eq("dealer_id", dealer.id);

  const { count: convertedLeads } = await supabase
    .from("leads")
    .select("*", { count: "exact", head: true })
    .eq("dealer_id", dealer.id)
    .eq("status", "converted");

  const conversionRate = (totalLeads || 0) > 0
    ? Math.round(((convertedLeads || 0) / (totalLeads || 1)) * 100)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Analytics</h1>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-1"><CardTitle className="text-xs text-muted-foreground">Total Leads</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{totalLeads || 0}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1"><CardTitle className="text-xs text-muted-foreground">Conversions</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{convertedLeads || 0}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1"><CardTitle className="text-xs text-muted-foreground">Conversion Rate</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{conversionRate}%</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1"><CardTitle className="text-xs text-muted-foreground">Avg Response Time</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{dealer.avg_response_time_hours ? `${dealer.avg_response_time_hours}h` : "N/A"}</p></CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          Charts will populate as leads come in. Start getting matches from the Outfitter AI to see trends here.
        </CardContent>
      </Card>
    </div>
  );
}
