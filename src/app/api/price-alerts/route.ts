import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST — toggle price alert
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { listingId } = await request.json();
  if (!listingId) {
    return NextResponse.json({ error: "listingId required" }, { status: 400 });
  }

  // Check if alert exists
  const { data: existing } = await supabase
    .from("price_alerts")
    .select("id, is_active")
    .eq("user_id", user.id)
    .eq("listing_id", listingId)
    .single();

  if (existing) {
    if (existing.is_active) {
      // Deactivate
      await supabase
        .from("price_alerts")
        .update({ is_active: false })
        .eq("id", existing.id);
      return NextResponse.json({ active: false });
    } else {
      // Reactivate
      const { data: listing } = await supabase
        .from("listings")
        .select("price")
        .eq("id", listingId)
        .single();

      await supabase
        .from("price_alerts")
        .update({ is_active: true, last_known_price: listing?.price || 0 })
        .eq("id", existing.id);
      return NextResponse.json({ active: true });
    }
  }

  // Create new alert
  const { data: listing } = await supabase
    .from("listings")
    .select("price")
    .eq("id", listingId)
    .single();

  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  await supabase.from("price_alerts").insert({
    user_id: user.id,
    listing_id: listingId,
    last_known_price: listing.price,
  });

  return NextResponse.json({ active: true });
}
