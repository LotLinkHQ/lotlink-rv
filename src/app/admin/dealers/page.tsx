import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Dealer Analytics" };

export default async function DealerAnalyticsPage() {
  const supabase = await createClient();

  const { data: dealers } = await supabase
    .from("dealers")
    .select("id, business_name, subscription_tier, subscription_status, total_leads, total_conversions, avg_response_time_hours, is_verified, city, state")
    .order("total_leads", { ascending: false });

  const activeCount = (dealers || []).filter((d) => d.subscription_status === "active").length;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Dealer Analytics</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Total Dealers</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{dealers?.length || 0}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Active Subscriptions</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{activeCount}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Total Leads Delivered</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{(dealers || []).reduce((sum, d) => sum + d.total_leads, 0)}</p></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">All Dealers</CardTitle></CardHeader>
        <CardContent>
          {!dealers || dealers.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No dealers yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left">
                  <th className="pb-2 font-medium">Dealer</th><th className="pb-2 font-medium">Tier</th><th className="pb-2 font-medium">Leads</th><th className="pb-2 font-medium">Conversions</th><th className="pb-2 font-medium">Avg Response</th>
                </tr></thead>
                <tbody>
                  {dealers.map((d) => (
                    <tr key={d.id} className="border-b">
                      <td className="py-2">
                        <span className="font-medium">{d.business_name}</span>
                        {d.city && d.state && <span className="text-xs text-muted-foreground ml-2">{d.city}, {d.state}</span>}
                        {d.is_verified && <Badge className="ml-2 text-xs" variant="secondary">Verified</Badge>}
                      </td>
                      <td className="py-2"><Badge variant="secondary" className="capitalize text-xs">{d.subscription_tier}</Badge></td>
                      <td className="py-2">{d.total_leads}</td>
                      <td className="py-2">{d.total_conversions}</td>
                      <td className="py-2">{d.avg_response_time_hours ? `${d.avg_response_time_hours}h` : "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
