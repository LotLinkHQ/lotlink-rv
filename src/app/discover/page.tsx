"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DealScoreBadge } from "@/components/deal-score-badge";
import { RV_TYPE_LABELS } from "@/lib/marketplace/deal-score";
import { Caravan, X, Star, Heart, Undo2, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface SwipeListing {
  id: string;
  slug: string;
  year: number;
  make: string;
  model: string;
  trim: string | null;
  rv_type: string;
  price: number;
  length_ft: number | null;
  sleeps: number | null;
  slides: number | null;
  city: string | null;
  state: string | null;
  deal_score: string | null;
  features: Record<string, unknown>;
}

export default function DiscoverPage() {
  const [listings, setListings] = useState<SwipeListing[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeCount, setSwipeCount] = useState(0);
  const [lastSwipe, setLastSwipe] = useState<{ listing: SwipeListing; direction: string } | null>(null);
  const [sessionId] = useState(() => {
    if (typeof window !== "undefined") {
      let id = localStorage.getItem("rv_swipe_session_id");
      if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem("rv_swipe_session_id", id);
      }
      return id;
    }
    return crypto.randomUUID();
  });
  const [animating, setAnimating] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(false);
  const router = useRouter();

  const fetchListings = useCallback(async () => {
    const res = await fetch(`/api/swipes?sessionId=${sessionId}`);
    if (res.ok) {
      const data = await res.json();
      setListings(data.listings || []);
      setCurrentIndex(0);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleSwipe = async (direction: string) => {
    if (currentIndex >= listings.length || animating) return;

    const listing = listings[currentIndex];
    setAnimating(direction);
    setFlipped(false);

    // Fire-and-forget swipe record
    fetch("/api/swipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: listing.id, direction, sessionId }),
    });

    setLastSwipe({ listing, direction });
    setSwipeCount((c) => c + 1);

    setTimeout(() => {
      setAnimating(null);
      setCurrentIndex((i) => i + 1);

      // Fetch more when running low
      if (currentIndex >= listings.length - 3) {
        fetchListings();
      }
    }, 300);
  };

  const handleUndo = () => {
    if (!lastSwipe || currentIndex === 0) return;
    setCurrentIndex((i) => i - 1);
    setSwipeCount((c) => c - 1);
    setLastSwipe(null);
    toast.success("Swipe undone");
  };

  const current = listings[currentIndex];
  const endOfDeck = currentIndex >= listings.length && listings.length > 0;

  if (endOfDeck) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4 text-center space-y-4">
        <Caravan className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-2xl font-bold">You&apos;ve seen all the RVs!</h2>
        <p className="text-muted-foreground">You swiped through {swipeCount} RVs. Check your results!</p>
        <div className="flex gap-3">
          <Button onClick={() => router.push("/discover/results")}>View Results</Button>
          <Button variant="outline" onClick={() => router.push("/listings")}>Browse All RVs</Button>
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="animate-pulse text-muted-foreground">Loading RVs...</div>
      </div>
    );
  }

  const features = current.features && typeof current.features === "object"
    ? Object.keys(current.features).slice(0, 2).map((k) => k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))
    : [];

  return (
    <div className="flex flex-col items-center min-h-[calc(100vh-4rem)] px-4 py-6">
      {/* Header */}
      <div className="w-full max-w-sm flex items-center justify-between mb-4">
        <span className="text-sm text-muted-foreground">{swipeCount} RVs swiped</span>
        <div className="flex gap-2">
          {swipeCount >= 5 && (
            <Button variant="ghost" size="sm" render={<Link href="/outfitter" />}>
              <MessageSquare className="h-4 w-4 mr-1" />
              Outfitter
            </Button>
          )}
        </div>
      </div>

      {/* Card */}
      <div className="relative w-full max-w-sm" style={{ perspective: "1000px" }}>
        <div
          className={`transition-all duration-300 ${
            animating === "yes" ? "translate-x-[120%] rotate-12 opacity-0" :
            animating === "no" ? "-translate-x-[120%] -rotate-12 opacity-0" :
            animating === "maybe" ? "-translate-y-[120%] opacity-0" : ""
          }`}
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "",
            transition: animating ? "all 300ms" : "transform 400ms",
          }}
        >
          {/* Front */}
          <Card
            className="cursor-pointer overflow-hidden"
            onClick={() => !animating && setFlipped(!flipped)}
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="h-56 bg-muted flex items-center justify-center relative">
              <Caravan className="h-16 w-16 text-muted-foreground/30" />
              <span className="absolute top-3 left-3 px-2 py-0.5 bg-primary text-primary-foreground text-xs rounded-full">
                {RV_TYPE_LABELS[current.rv_type] || current.rv_type}
              </span>
            </div>
            <CardContent className="p-4 space-y-2">
              <h3 className="font-bold text-lg">
                {current.year} {current.make} {current.model}
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">${current.price.toLocaleString()}</span>
                <DealScoreBadge score={current.deal_score} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {current.length_ft && <span className="text-xs bg-muted px-2 py-0.5 rounded-full">{current.length_ft}ft</span>}
                {current.sleeps && <span className="text-xs bg-muted px-2 py-0.5 rounded-full">Sleeps {current.sleeps}</span>}
                {current.slides !== null && current.slides > 0 && <span className="text-xs bg-muted px-2 py-0.5 rounded-full">{current.slides} Slides</span>}
                {features.map((f) => <span key={f} className="text-xs bg-muted px-2 py-0.5 rounded-full">{f}</span>)}
              </div>
              <p className="text-xs text-muted-foreground text-center mt-2">Tap for details</p>
            </CardContent>
          </Card>

          {/* Back (hidden via backface) */}
          {flipped && (
            <Card
              className="absolute inset-0 cursor-pointer overflow-hidden"
              onClick={() => setFlipped(false)}
              style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
            >
              <CardContent className="p-4 space-y-3 h-full overflow-y-auto">
                <h3 className="font-bold">
                  {current.year} {current.make} {current.model} {current.trim || ""}
                </h3>
                <p className="text-xl font-bold">${current.price.toLocaleString()}</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><span className="text-muted-foreground">Type:</span> {RV_TYPE_LABELS[current.rv_type]}</div>
                  {current.length_ft && <div><span className="text-muted-foreground">Length:</span> {current.length_ft}ft</div>}
                  {current.sleeps && <div><span className="text-muted-foreground">Sleeps:</span> {current.sleeps}</div>}
                  {current.slides !== null && <div><span className="text-muted-foreground">Slides:</span> {current.slides}</div>}
                </div>
                {current.city && current.state && (
                  <p className="text-sm text-muted-foreground">{current.city}, {current.state}</p>
                )}
                <p className="text-xs text-muted-foreground text-center">Tap to flip back</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-4 mt-6">
        <Button
          variant="outline"
          size="icon-lg"
          className="rounded-full border-red-300 hover:bg-red-50 text-red-500"
          onClick={() => handleSwipe("no")}
        >
          <X className="h-6 w-6" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="rounded-full border-gray-300"
          onClick={handleUndo}
          disabled={!lastSwipe}
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon-lg"
          className="rounded-full border-blue-300 hover:bg-blue-50 text-blue-500"
          onClick={() => handleSwipe("maybe")}
        >
          <Star className="h-6 w-6" />
        </Button>
        <Button
          variant="outline"
          size="icon-lg"
          className="rounded-full border-green-300 hover:bg-green-50 text-green-500"
          onClick={() => handleSwipe("yes")}
        >
          <Heart className="h-6 w-6" />
        </Button>
      </div>

      <div className="flex gap-6 mt-4 text-xs text-muted-foreground">
        <span>← No</span>
        <span>↑ Maybe</span>
        <span>Yes →</span>
      </div>
    </div>
  );
}
