import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Dealer Settings" };

export default async function DealerSettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/signin");

  const { data: dealer } = await supabase
    .from("dealers")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!dealer) redirect("/dealer/signup");

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader><CardTitle className="text-lg">Business Information</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Business Name</span><span className="font-medium">{dealer.business_name}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span>{dealer.email}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span>{dealer.phone || "Not set"}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Location</span><span>{dealer.city && dealer.state ? `${dealer.city}, ${dealer.state}` : "Not set"}</span></div>
          {dealer.is_verified && <Badge variant="secondary" className="bg-green-500/10 text-green-700">Verified Dealer</Badge>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Subscription</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Plan</span><Badge variant="secondary" className="capitalize">{dealer.subscription_tier}</Badge></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Status</span><Badge variant="secondary" className="capitalize">{dealer.subscription_status}</Badge></div>
        </CardContent>
      </Card>
    </div>
  );
}
