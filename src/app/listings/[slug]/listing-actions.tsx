"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Heart, Bell, Share2, Phone } from "lucide-react";

interface ListingActionsProps {
  listingId: string;
}

export function ListingActions({ listingId }: ListingActionsProps) {
  const [favorited, setFavorited] = useState(false);
  const [alertActive, setAlertActive] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const requireAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push(`/auth/signin?redirect=${window.location.pathname}`);
      return false;
    }
    return true;
  };

  const toggleFavorite = async () => {
    if (!(await requireAuth())) return;

    setFavorited(!favorited);
    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId }),
    });

    if (res.ok) {
      const data = await res.json();
      setFavorited(data.favorited);
      toast.success(data.favorited ? "Saved to favorites!" : "Removed from favorites");
    } else {
      setFavorited(!favorited); // Revert
      toast.error("Something went wrong");
    }
  };

  const toggleAlert = async () => {
    if (!(await requireAuth())) return;

    setAlertActive(!alertActive);
    const res = await fetch("/api/price-alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId }),
    });

    if (res.ok) {
      const data = await res.json();
      setAlertActive(data.active);
      toast.success(data.active ? "Price alert activated!" : "Price alert deactivated");
    } else {
      setAlertActive(!alertActive);
      toast.error("Something went wrong");
    }
  };

  const share = async () => {
    await navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard!");
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={toggleFavorite} variant="outline" className="flex-1">
        <Heart className={`h-4 w-4 mr-2 ${favorited ? "fill-red-500 text-red-500" : ""}`} />
        {favorited ? "Saved" : "Save"}
      </Button>
      <Button onClick={toggleAlert} variant="outline" className="flex-1">
        <Bell className={`h-4 w-4 mr-2 ${alertActive ? "fill-primary text-primary" : ""}`} />
        {alertActive ? "Alert Active" : "Price Alert"}
      </Button>
      <Button onClick={share} variant="outline" size="icon">
        <Share2 className="h-4 w-4" />
      </Button>
      <Button className="w-full mt-2">
        <Phone className="h-4 w-4 mr-2" />
        Contact Dealer
      </Button>
    </div>
  );
}
