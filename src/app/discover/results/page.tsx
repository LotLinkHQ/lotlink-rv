"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Caravan, Share2, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface SwipeResult {
  direction: string;
  listings: {
    id: string;
    slug: string;
    year: number;
    make: string;
    model: string;
    price: number;
    rv_type: string;
  };
}

export default function ResultsPage() {
  const [results, setResults] = useState<SwipeResult[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const sessionId = localStorage.getItem("rv_swipe_session_id");
      if (!sessionId) {
        router.push("/discover");
        return;
      }

      const { data } = await supabase
        .from("swipes")
        .select("direction, listings(id, slug, year, make, model, price, rv_type)")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: false });

      if (!data || data.length === 0) {
        toast.error("Start swiping to see your results!");
        router.push("/discover");
        return;
      }

      setResults(data as unknown as SwipeResult[]);
      setLoading(false);
    }
    load();
  }, [router, supabase]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">Loading...</div>;
  }

  const yes = results.filter((r) => r.direction === "yes");
  const no = results.filter((r) => r.direction === "no");
  const maybe = results.filter((r) => r.direction === "maybe");
  const total = results.length;

  // Simple style classification
  const likedTypes = yes.map((r) => r.listings.rv_type);
  const avgPrice = yes.length > 0
    ? Math.round(yes.reduce((sum, r) => sum + r.listings.price, 0) / yes.length)
    : 0;

  let styleLabel = "The Explorer";
  if (avgPrice > 120000) styleLabel = "Luxury Cruiser";
  else if (avgPrice < 25000) styleLabel = "Budget Explorer";
  else if (likedTypes.includes("class_b")) styleLabel = "Adventure Van Lifer";
  else if (likedTypes.includes("class_a") || likedTypes.includes("fifth_wheel")) {
    if (avgPrice > 80000) styleLabel = "Full-Time Dreamer";
  } else if (avgPrice < 40000) styleLabel = "Weekend Warrior";

  const topMatch = yes[0]?.listings;

  const handleShare = async () => {
    const text = `I'm a ${styleLabel}! I swiped through ${total} RVs on RV Marketplace. Find your RV style!`;
    if (navigator.share) {
      await navigator.share({ title: "My RV Style", text, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
      toast.success("Copied to clipboard!");
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl space-y-8">
      {/* Hero */}
      <div className="text-center space-y-3">
        <Caravan className="h-12 w-12 mx-auto text-primary" />
        <h1 className="text-3xl font-bold">Your RV Style:</h1>
        <p className="text-4xl font-bold text-primary">{styleLabel}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 text-center">
        <Card>
          <CardContent className="py-4">
            <p className="text-2xl font-bold text-green-500">{yes.length}</p>
            <p className="text-xs text-muted-foreground">Liked</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-2xl font-bold text-blue-500">{maybe.length}</p>
            <p className="text-xs text-muted-foreground">Maybe</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-2xl font-bold text-red-500">{no.length}</p>
            <p className="text-xs text-muted-foreground">Passed</p>
          </CardContent>
        </Card>
      </div>

      {avgPrice > 0 && (
        <p className="text-center text-sm text-muted-foreground">
          Average price of liked RVs: <span className="font-semibold">${avgPrice.toLocaleString()}</span>
        </p>
      )}

      {/* Top Match */}
      {topMatch && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Your Top Match</h2>
          <Link href={`/listings/${topMatch.slug}`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="flex items-center gap-4 py-4">
                <div className="h-16 w-16 bg-muted rounded-lg flex items-center justify-center shrink-0">
                  <Caravan className="h-8 w-8 text-muted-foreground/40" />
                </div>
                <div>
                  <p className="font-semibold">{topMatch.year} {topMatch.make} {topMatch.model}</p>
                  <p className="text-lg font-bold">${topMatch.price.toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      )}

      {/* All Liked */}
      {yes.length > 1 && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">All Liked RVs</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {yes.map((r) => (
              <Link key={r.listings.id} href={`/listings/${r.listings.slug}`} className="shrink-0">
                <Card className="w-40 hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-3">
                    <p className="text-xs font-semibold truncate">{r.listings.year} {r.listings.make} {r.listings.model}</p>
                    <p className="text-sm font-bold">${r.listings.price.toLocaleString()}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3">
        <Button onClick={handleShare} variant="outline" className="w-full">
          <Share2 className="h-4 w-4 mr-2" />
          Share Your RV Style
        </Button>
        <Button className="w-full" render={<Link href="/outfitter" />}>
          <MessageSquare className="h-4 w-4 mr-2" />
          Talk to the RV Outfitter
        </Button>
        <Button variant="outline" className="w-full" render={<Link href="/listings" />}>
          Browse All RVs
        </Button>
        <Button variant="ghost" className="w-full" onClick={() => {
          localStorage.removeItem("rv_swipe_session_id");
          router.push("/discover");
        }}>
          Swipe Again
        </Button>
      </div>
    </div>
  );
}
