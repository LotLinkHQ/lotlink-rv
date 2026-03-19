import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET — list user's favorites
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: favorites } = await supabase
    .from("favorites")
    .select("*, listings(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return NextResponse.json({ favorites: favorites || [] });
}

// POST — toggle favorite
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

  // Check if already favorited
  const { data: existing } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", user.id)
    .eq("listing_id", listingId)
    .single();

  if (existing) {
    // Unfavorite
    await supabase.from("favorites").delete().eq("id", existing.id);
    return NextResponse.json({ favorited: false });
  }

  // Favorite — get current price
  const { data: listing } = await supabase
    .from("listings")
    .select("price")
    .eq("id", listingId)
    .single();

  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  await supabase.from("favorites").insert({
    user_id: user.id,
    listing_id: listingId,
    price_at_save: listing.price,
  });

  return NextResponse.json({ favorited: true });
}
