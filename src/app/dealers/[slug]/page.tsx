import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Globe, Package, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: dealer } = await supabase.from("dealers").select("business_name, city, state, description").eq("slug", slug).single();
  if (!dealer) return { title: "Dealer Not Found" };
  return {
    title: `${dealer.business_name} — RV Dealer`,
    description: dealer.description || `${dealer.business_name} in ${dealer.city}, ${dealer.state}. Browse their RV inventory on RV Marketplace.`,
  };
}

export default async function DealerProfilePage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: dealer } = await supabase
    .from("dealers")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!dealer) notFound();

  const { count: listingCount } = await supabase
    .from("listings")
    .select("*", { count: "exact", head: true })
    .eq("dealer_id", dealer.id)
    .eq("status", "active");

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 bg-muted rounded-xl flex items-center justify-center shrink-0">
            <Package className="h-8 w-8 text-muted-foreground/40" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{dealer.business_name}</h1>
              {dealer.is_verified && (
                <CheckCircle2 className="h-5 w-5 text-blue-500" />
              )}
            </div>
            {dealer.city && dealer.state && (
              <p className="text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="h-4 w-4" />
                {dealer.city}, {dealer.state}
              </p>
            )}
          </div>
        </div>

        {dealer.description && (
          <p className="text-sm text-muted-foreground">{dealer.description}</p>
        )}

        <div className="flex flex-wrap gap-3">
          {dealer.phone && (
            <Card>
              <CardContent className="flex items-center gap-2 py-3 px-4">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{dealer.phone}</span>
              </CardContent>
            </Card>
          )}
          {dealer.website && (
            <Card>
              <CardContent className="py-3 px-4">
                <a href={dealer.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline">
                  <Globe className="h-4 w-4" />
                  Website
                </a>
              </CardContent>
            </Card>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">{listingCount || 0} Active Listings</h2>
            <Button variant="outline" size="sm" render={<Link href={`/listings?dealer=${slug}`} />}>
              View All
            </Button>
          </div>
          {dealer.avg_response_time_hours && (
            <Badge variant="secondary">
              Avg response: {dealer.avg_response_time_hours}h
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
