"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DealScoreBadge } from "@/components/deal-score-badge";
import { RV_TYPE_LABELS } from "@/lib/marketplace/deal-score";
import { Caravan, Heart } from "lucide-react";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Array<{ id: string; price_at_save: number; listings: Record<string, unknown> }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/favorites");
      if (res.ok) {
        const data = await res.json();
        setFavorites(data.favorites || []);
      }
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-72" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">My Favorites</h1>

      {favorites.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <Heart className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">No saved RVs yet</p>
          <p className="text-sm text-muted-foreground">
            Browse listings to find your next adventure.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {favorites.map((fav) => {
            const l = fav.listings as Record<string, unknown>;
            const priceDiff = (l.price as number) - fav.price_at_save;

            return (
              <Link key={fav.id} href={`/listings/${l.slug}`}>
                <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                  <div className="h-40 bg-muted flex items-center justify-center">
                    <Caravan className="h-10 w-10 text-muted-foreground/40" />
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-sm">
                      {l.year as number} {l.make as string} {l.model as string}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-lg font-bold">${(l.price as number).toLocaleString()}</span>
                      <DealScoreBadge score={l.deal_score as string} />
                    </div>
                    {priceDiff !== 0 && (
                      <p className={`text-xs mt-1 ${priceDiff < 0 ? "text-green-600" : "text-red-500"}`}>
                        Price {priceDiff < 0 ? "dropped" : "increased"} ${Math.abs(priceDiff).toLocaleString()} since saved
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {RV_TYPE_LABELS[l.rv_type as string] || String(l.rv_type)}
                      {l.city && l.state ? ` · ${String(l.city)}, ${String(l.state)}` : null}
                    </p>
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
