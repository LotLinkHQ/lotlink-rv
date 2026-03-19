import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSystemPrompt } from "@/lib/outfitter/system-prompt";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

// GET — list user's conversations
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: conversations, error } = await supabase
    .from("conversations")
    .select("*, conversation_messages(count), buyer_profiles(completeness_score, questions_covered)")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(20);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ conversations });
}

// POST — create a new conversation
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let guestSessionId: string | null = null;

  if (!user) {
    const body = await request.json().catch(() => ({}));
    guestSessionId = body.guestSessionId;
    if (!guestSessionId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  // Check for existing active conversation
  if (user) {
    const { data: existing } = await supabase
      .from("conversations")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "active")
      .limit(1)
      .single();

    if (existing) {
      return NextResponse.json({ conversationId: existing.id, existing: true });
    }
  }

  // Create new conversation
  const { data: conversation, error } = await supabase
    .from("conversations")
    .insert({
      user_id: user?.id || null,
      guest_session_id: guestSessionId,
      status: "active",
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Insert system prompt message (never shown to user)
  const systemPrompt = getSystemPrompt();
  await supabase.from("conversation_messages").insert({
    conversation_id: conversation.id,
    role: "system",
    content: systemPrompt,
  });

  // Generate initial greeting via Gemini
  try {
    const model = genAI.getGenerativeModel({
      model: MODEL,
      systemInstruction: systemPrompt,
    });

    const result = await model.generateContent(
      "Start the conversation with a warm, casual greeting. Introduce yourself as the RV Outfitter and ask an opening question to get the buyer talking about what brought them here."
    );

    let greeting = result.response.text();

    // Strip any JSON extraction block from greeting
    greeting = greeting.replace(/```json\s*\n[\s\S]*?\n\s*```/, "").trim();

    // Save greeting
    await supabase.from("conversation_messages").insert({
      conversation_id: conversation.id,
      role: "assistant",
      content: greeting,
    });

    // Create buyer profile
    if (user) {
      await supabase.from("buyer_profiles").insert({
        user_id: user.id,
        conversation_id: conversation.id,
      });
    }

    return NextResponse.json({
      conversationId: conversation.id,
      greeting,
      existing: false,
    });
  } catch {
    // Even if Gemini fails, conversation is created
    return NextResponse.json({
      conversationId: conversation.id,
      greeting: "Hey! I'm the RV Outfitter — I help people find the perfect RV. What's got you thinking about hitting the road?",
      existing: false,
    });
  }
}
