import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users } from "lucide-react";

export const metadata = { title: "Leads" };

export default async function LeadsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/signin");

  const { data: dealer } = await supabase
    .from("dealers")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!dealer) redirect("/dealer/signup");

  const { data: leads } = await supabase
    .from("leads")
    .select("id, status, outfitter_match_score, buyer_summary, created_at, listing_id")
    .eq("dealer_id", dealer.id)
    .order("created_at", { ascending: false });

  const statusColors: Record<string, string> = {
    new: "bg-blue-500/10 text-blue-700",
    viewed: "bg-yellow-500/10 text-yellow-700",
    contacted: "bg-orange-500/10 text-orange-700",
    converted: "bg-green-500/10 text-green-700",
    lost: "bg-gray-500/10 text-gray-600",
  };

  const formatTime = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return "Just now";
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Leads</h1>

      {!leads || leads.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <Users className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">No leads yet</p>
          <p className="text-sm text-muted-foreground">
            Leads arrive when the Outfitter AI matches buyers with your listings.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => {
            const summary = lead.buyer_summary as Record<string, unknown>;
            return (
              <Link key={lead.id} href={`/dealer/leads/${lead.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="flex items-center justify-between py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm">{String(summary?.name || "Anonymous Buyer")}</p>
                        {lead.outfitter_match_score && (
                          <Badge variant="secondary" className={
                            lead.outfitter_match_score >= 80 ? "bg-green-500/10 text-green-700" :
                            lead.outfitter_match_score >= 60 ? "bg-yellow-500/10 text-yellow-700" : "bg-red-500/10 text-red-700"
                          }>
                            {lead.outfitter_match_score}% match
                          </Badge>
                        )}
                      </div>
                      <div className="flex gap-3 text-xs text-muted-foreground">
                        {summary?.budget ? <span>Budget: {String(summary.budget)}</span> : null}
                        {summary?.tow_vehicle ? <span>Tow: {String(summary.tow_vehicle)}</span> : null}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">{formatTime(lead.created_at)}</span>
                      <Badge className={statusColors[lead.status]} variant="secondary">{lead.status}</Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
