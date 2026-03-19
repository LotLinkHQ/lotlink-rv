import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RV_TYPE_LABELS } from "@/lib/marketplace/deal-score";

export const metadata = { title: "Marketplace Analytics" };

export default async function MarketplaceAnalyticsPage() {
  const supabase = await createClient();

  const { count: totalListings } = await supabase.from("listings").select("*", { count: "exact", head: true }).eq("status", "active");
  const { count: totalFavorites } = await supabase.from("favorites").select("*", { count: "exact", head: true });
  const { count: totalAlerts } = await supabase.from("price_alerts").select("*", { count: "exact", head: true }).eq("is_active", true);

  // Type distribution
  const { data: typeData } = await supabase.from("listings").select("rv_type").eq("status", "active");
  const typeCounts: Record<string, number> = {};
  (typeData || []).forEach((l) => { typeCounts[l.rv_type] = (typeCounts[l.rv_type] || 0) + 1; });

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Marketplace Analytics</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Active Listings</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{totalListings || 0}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Total Favorites</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{totalFavorites || 0}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Active Price Alerts</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{totalAlerts || 0}</p></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">Listings by Type</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {Object.entries(typeCounts).sort((a, b) => b[1] - a[1]).map(([type, count]) => (
            <div key={type} className="flex items-center justify-between text-sm">
              <span>{RV_TYPE_LABELS[type] || type}</span>
              <div className="flex items-center gap-2">
                <div className="h-2 bg-primary rounded-full" style={{ width: `${(count / (totalListings || 1)) * 200}px` }} />
                <span className="font-medium">{count}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
