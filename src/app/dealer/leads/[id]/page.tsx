import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function LeadDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/signin");

  const { data: dealer } = await supabase
    .from("dealers")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!dealer) redirect("/dealer/signup");

  const { data: lead } = await supabase
    .from("leads")
    .select("*")
    .eq("id", id)
    .eq("dealer_id", dealer.id)
    .single();

  if (!lead) notFound();

  // Auto-mark as viewed
  if (lead.status === "new") {
    const responseHours = (Date.now() - new Date(lead.created_at).getTime()) / (1000 * 60 * 60);
    await supabase.from("leads").update({
      status: "viewed",
      response_time_hours: Math.round(responseHours * 100) / 100,
    }).eq("id", id);
  }

  const summary = lead.buyer_summary as Record<string, unknown>;

  const goldenTicketSections = [
    { label: "Budget & Financing", fields: ["budget_min", "budget_max", "payment_preference", "monthly_payment_max"] },
    { label: "Usage & Lifestyle", fields: ["usage_pattern", "activities"] },
    { label: "Travel Party", fields: ["travel_party_adults", "travel_party_children", "has_pets", "pet_details"] },
    { label: "RV Preferences", fields: ["rv_type", "condition_preference", "wants_motorized"] },
    { label: "Trade-In", fields: ["has_trade_in", "trade_in_details"] },
    { label: "Tow Vehicle", fields: ["tow_vehicle", "tow_capacity_lbs"] },
    { label: "Size Requirements", fields: ["max_length_ft", "max_weight_lbs", "size_notes"] },
    { label: "Must-Haves & Deal-Breakers", fields: ["must_haves", "nice_to_haves", "deal_breakers"] },
  ];

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <Button variant="ghost" size="sm" render={<Link href="/dealer/leads" />}>
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Leads
      </Button>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{String(summary?.name || "Anonymous Buyer")}</h1>
          {lead.outfitter_match_score && (
            <Badge className="mt-1" variant="secondary">{lead.outfitter_match_score}% match</Badge>
          )}
        </div>
        <Badge variant="secondary">{lead.status}</Badge>
      </div>

      {/* Golden Ticket Profile */}
      <div className="grid gap-4 md:grid-cols-2">
        {goldenTicketSections.map((section) => {
          const hasData = section.fields.some((f) => summary[f] !== undefined && summary[f] !== null);
          if (!hasData) return null;

          return (
            <Card key={section.label}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">{section.label}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {section.fields.map((field) => {
                  const val = summary[field];
                  if (val === undefined || val === null) return null;
                  const label = field.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase());
                  const display = Array.isArray(val) ? (val as string[]).join(", ") : String(val);
                  return (
                    <div key={field} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-medium">{display}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Dealer Notes */}
      {lead.dealer_notes && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Your Notes</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm">{lead.dealer_notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
