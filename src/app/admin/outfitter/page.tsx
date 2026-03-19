import { createClient } from "@/lib/supabase/server";
import { getDateRange } from "@/lib/admin/date-range";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Outfitter Analytics" };

interface Props { searchParams: Promise<{ range?: string; from?: string; to?: string }> }

export default async function OutfitterAnalyticsPage({ searchParams }: Props) {
  const params = await searchParams;
  const { from, label } = getDateRange(params);
  const supabase = await createClient();
  const fromISO = from.toISOString();

  const [totalConvos, completedConvos, totalRatings] = await Promise.all([
    supabase.from("conversations").select("*", { count: "exact", head: true }).gte("created_at", fromISO),
    supabase.from("conversations").select("*", { count: "exact", head: true }).eq("status", "completed").gte("created_at", fromISO),
    supabase.from("conversation_ratings").select("rating", { count: "exact" }).gte("created_at", fromISO),
  ]);

  const completionRate = (totalConvos.count || 0) > 0
    ? Math.round(((completedConvos.count || 0) / (totalConvos.count || 1)) * 100)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Outfitter Analytics</h1>
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Total Conversations</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{totalConvos.count || 0}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Completion Rate</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{completionRate}%</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Ratings Received</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{totalRatings.count || 0}</p></CardContent>
        </Card>
      </div>
    </div>
  );
}
