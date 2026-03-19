import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST — record a swipe
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const body = await request.json();
  const { listingId, direction, sessionId } = body;

  if (!listingId || !direction || !sessionId) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const { error } = await supabase.from("swipes").insert({
    user_id: user?.id || null,
    listing_id: listingId,
    direction,
    session_id: sessionId,
  });

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

// GET — get feed of listings to swipe
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");
  const supabase = await createClient();

  if (!sessionId) {
    return NextResponse.json({ error: "sessionId required" }, { status: 400 });
  }

  // Get already-swiped listing IDs
  const { data: swiped } = await supabase
    .from("swipes")
    .select("listing_id")
    .eq("session_id", sessionId);

  const swipedIds = (swiped || []).map((s) => s.listing_id);

  // Fetch active listings not yet swiped
  let query = supabase
    .from("listings")
    .select("id, slug, year, make, model, trim, rv_type, condition, price, length_ft, dry_weight_lbs, sleeps, slides, features, photos, city, state, deal_score")
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(10);

  if (swipedIds.length > 0) {
    query = query.not("id", "in", `(${swipedIds.join(",")})`);
  }

  const { data: listings } = await query;

  return NextResponse.json({ listings: listings || [] });
}
