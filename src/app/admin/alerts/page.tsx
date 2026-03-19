import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

export const metadata = { title: "Alerts & Indicators" };

export default async function AlertsPage() {
  const supabase = await createClient();

  // Check key health indicators
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();

  const { count: newConvos } = await supabase.from("conversations").select("*", { count: "exact", head: true }).gte("created_at", weekAgo);
  const { count: slowLeads } = await supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "new").lte("created_at", new Date(Date.now() - 24 * 3600000).toISOString());

  const alerts = [
    {
      label: "Outfitter Conversations (7d)",
      value: newConvos || 0,
      status: (newConvos || 0) > 0 ? "ok" : "warning",
      message: (newConvos || 0) > 0 ? `${newConvos} conversations this week` : "No conversations this week",
    },
    {
      label: "Unresponded Leads (>24h)",
      value: slowLeads || 0,
      status: (slowLeads || 0) === 0 ? "ok" : "warning",
      message: (slowLeads || 0) === 0 ? "All leads responded to within 24h" : `${slowLeads} leads waiting >24h for response`,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Alerts & Leading Indicators</h1>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <Card key={alert.label} className={alert.status === "warning" ? "border-orange-200" : ""}>
            <CardContent className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                {alert.status === "ok" ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                )}
                <div>
                  <p className="font-medium text-sm">{alert.label}</p>
                  <p className="text-xs text-muted-foreground">{alert.message}</p>
                </div>
              </div>
              <Badge variant="secondary" className={alert.status === "ok" ? "bg-green-500/10 text-green-700" : "bg-orange-500/10 text-orange-700"}>
                {alert.status === "ok" ? "Healthy" : "Attention"}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          More alerts and configurable thresholds will be added as the platform scales.
        </CardContent>
      </Card>
    </div>
  );
}
