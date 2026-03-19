import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateMatches } from "@/lib/outfitter/matching";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const { conversationId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get buyer profile
  const { data: profile } = await supabase
    .from("buyer_profiles")
    .select("*")
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "No buyer profile found" }, { status: 404 });
  }

  if (profile.completeness_score < 0.75) {
    return NextResponse.json(
      { error: "Profile not complete enough for matching" },
      { status: 400 }
    );
  }

  // Generate matches
  const matches = generateMatches(profile);

  // Store matches
  for (const match of matches) {
    await supabase.from("matches").insert({
      buyer_profile_id: profile.id,
      listing_id: match.listing_id,
      match_score: match.match_score,
      match_reasons: match.match_reasons,
      listing_snapshot: match.listing_snapshot,
    });
  }

  // Update conversation status
  await supabase
    .from("conversations")
    .update({ status: "completed" })
    .eq("id", conversationId);

  return NextResponse.json({ matches });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const { conversationId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("buyer_profiles")
    .select("id")
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ matches: [] });
  }

  const { data: matches } = await supabase
    .from("matches")
    .select("*")
    .eq("buyer_profile_id", profile.id)
    .order("match_score", { ascending: false });

  return NextResponse.json({ matches: matches || [] });
}
