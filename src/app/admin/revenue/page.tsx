import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TIER_PRICING: Record<string, number> = { basic: 299, professional: 599, enterprise: 999 };

export const metadata = { title: "Revenue" };

export default async function RevenuePage() {
  const supabase = await createClient();

  const { data: dealers } = await supabase
    .from("dealers")
    .select("subscription_tier, subscription_status")
    .eq("subscription_status", "active");

  const activeDealers = dealers || [];
  const mrr = activeDealers.reduce((sum, d) => sum + (TIER_PRICING[d.subscription_tier] || 0), 0);
  const arr = mrr * 12;

  const tierBreakdown: Record<string, number> = {};
  activeDealers.forEach((d) => {
    tierBreakdown[d.subscription_tier] = (tierBreakdown[d.subscription_tier] || 0) + 1;
  });

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Revenue</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-green-200 bg-green-50/50">
          <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Monthly Recurring Revenue</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold text-green-700">${mrr.toLocaleString()}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Annual Run Rate</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">${arr.toLocaleString()}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Paying Dealers</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{activeDealers.length}</p></CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">Tier Distribution</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {Object.entries(TIER_PRICING).map(([tier, price]) => (
            <div key={tier} className="flex items-center justify-between text-sm">
              <span className="capitalize font-medium">{tier} (${price}/mo)</span>
              <span>{tierBreakdown[tier] || 0} dealers = ${((tierBreakdown[tier] || 0) * price).toLocaleString()}/mo</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
