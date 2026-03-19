import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const claimSchema = z.object({
  guestSessionId: z.string().min(1),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = claimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Find guest conversation
  const { data: conversation } = await supabase
    .from("conversations")
    .select("id")
    .eq("guest_session_id", parsed.data.guestSessionId)
    .is("user_id", null)
    .single();

  if (!conversation) {
    return NextResponse.json({ error: "Guest session not found" }, { status: 404 });
  }

  // Claim the conversation
  await supabase
    .from("conversations")
    .update({
      user_id: user.id,
      guest_session_id: null,
    })
    .eq("id", conversation.id);

  // Create/update buyer profile
  const { data: existingProfile } = await supabase
    .from("buyer_profiles")
    .select("id")
    .eq("conversation_id", conversation.id)
    .single();

  if (!existingProfile) {
    await supabase.from("buyer_profiles").insert({
      user_id: user.id,
      conversation_id: conversation.id,
    });
  } else {
    await supabase
      .from("buyer_profiles")
      .update({ user_id: user.id })
      .eq("conversation_id", conversation.id);
  }

  return NextResponse.json({ conversationId: conversation.id });
}
