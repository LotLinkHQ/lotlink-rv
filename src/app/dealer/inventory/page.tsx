import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Caravan } from "lucide-react";

export const metadata = { title: "Inventory" };

export default async function InventoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/signin");

  const { data: dealer } = await supabase
    .from("dealers")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!dealer) redirect("/dealer/signup");

  const { data: listings } = await supabase
    .from("listings")
    .select("id, year, make, model, trim, price, status, rv_type, created_at, slug")
    .eq("dealer_id", dealer.id)
    .order("created_at", { ascending: false });

  const statusColors: Record<string, string> = {
    active: "bg-green-500/10 text-green-700",
    draft: "bg-gray-500/10 text-gray-600",
    pending: "bg-yellow-500/10 text-yellow-700",
    sold: "bg-blue-500/10 text-blue-700",
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Inventory</h1>
        <Button render={<Link href="/dealer/inventory/new" />}>
          <Plus className="h-4 w-4 mr-1" />
          Add Listing
        </Button>
      </div>

      {!listings || listings.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <Caravan className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">No listings yet</p>
          <Button render={<Link href="/dealer/inventory/new" />}>Add Your First Listing</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((listing) => (
            <Card key={listing.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="font-semibold text-sm">
                    {listing.year} {listing.make} {listing.model} {listing.trim || ""}
                  </p>
                  <p className="text-lg font-bold">${listing.price.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">
                    Listed {new Date(listing.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={statusColors[listing.status]} variant="secondary">
                    {listing.status}
                  </Badge>
                  <Button variant="outline" size="sm" render={<Link href={`/dealer/inventory/${listing.id}/edit`} />}>
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
