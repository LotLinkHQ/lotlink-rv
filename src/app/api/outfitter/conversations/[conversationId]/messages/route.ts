import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { extractDataFromResponse, calculateCompleteness } from "@/lib/outfitter/extraction";
import { getSystemPrompt } from "@/lib/outfitter/system-prompt";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const GUEST_MESSAGE_LIMIT = parseInt(process.env.GUEST_MESSAGE_LIMIT || "3", 10);

const messageSchema = z.object({
  content: z.string().min(1).max(2000),
  guestSessionId: z.string().optional(),
});

// GET — fetch messages for a conversation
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

  // Verify conversation ownership
  const { data: conversation } = await supabase
    .from("conversations")
    .select("id")
    .eq("id", conversationId)
    .eq("user_id", user.id)
    .single();

  if (!conversation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: messages } = await supabase
    .from("conversation_messages")
    .select("id, role, content, created_at")
    .eq("conversation_id", conversationId)
    .neq("role", "system")
    .order("created_at", { ascending: true });

  return NextResponse.json({ messages: messages || [] });
}

// POST — send a message and get streamed AI response
export async function POST(
  request: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const { conversationId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const body = await request.json();
  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid message" }, { status: 400 });
  }

  const { content, guestSessionId } = parsed.data;

  // Verify conversation ownership
  let conversationQuery = supabase
    .from("conversations")
    .select("id, status, user_id, guest_session_id")
    .eq("id", conversationId);

  if (user) {
    conversationQuery = conversationQuery.eq("user_id", user.id);
  } else if (guestSessionId) {
    conversationQuery = conversationQuery.eq("guest_session_id", guestSessionId);
  } else {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: conversation } = await conversationQuery.single();

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  if (conversation.status !== "active") {
    return NextResponse.json({ error: "Conversation is no longer active" }, { status: 400 });
  }

  // Guest message limit check
  if (!user && guestSessionId) {
    const { count } = await supabase
      .from("conversation_messages")
      .select("*", { count: "exact", head: true })
      .eq("conversation_id", conversationId)
      .eq("role", "user");

    if ((count || 0) >= GUEST_MESSAGE_LIMIT) {
      return NextResponse.json({ error: "guest_limit_reached" }, { status: 403 });
    }
  }

  // Save user message
  await supabase.from("conversation_messages").insert({
    conversation_id: conversationId,
    role: "user",
    content,
  });

  // Fetch conversation history
  const { data: allMessages } = await supabase
    .from("conversation_messages")
    .select("role, content")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (!allMessages) {
    return NextResponse.json({ error: "Failed to load messages" }, { status: 500 });
  }

  // Build Gemini conversation history
  const systemMessage = allMessages.find((m) => m.role === "system");
  const chatMessages = allMessages.filter((m) => m.role !== "system");

  // Fetch existing buyer profile for context
  let buyerProfile = null;
  if (user) {
    const { data } = await supabase
      .from("buyer_profiles")
      .select("*")
      .eq("conversation_id", conversationId)
      .single();
    buyerProfile = data;
  }

  const systemPrompt = systemMessage?.content || getSystemPrompt(buyerProfile || undefined);

  // Convert to Gemini format
  const geminiHistory = chatMessages.slice(0, -1).map((m) => ({
    role: m.role === "assistant" ? "model" as const : "user" as const,
    parts: [{ text: m.content }],
  }));

  // Stream response from Gemini
  const encoder = new TextEncoder();
  let fullResponse = "";

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const model = genAI.getGenerativeModel({
          model: MODEL,
          systemInstruction: systemPrompt,
        });

        const chat = model.startChat({ history: geminiHistory });
        const result = await chat.sendMessageStream(content);

        for await (const chunk of result.stream) {
          const text = chunk.text();
          fullResponse += text;
          controller.enqueue(encoder.encode(text));
        }

        controller.close();

        // Post-stream processing
        const { cleanContent, extractedData } = extractDataFromResponse(fullResponse);

        // Save assistant message (clean, no JSON block)
        await supabase.from("conversation_messages").insert({
          conversation_id: conversationId,
          role: "assistant",
          content: cleanContent,
          metadata: Object.keys(extractedData).length > 0
            ? { extracted: extractedData }
            : null,
        });

        // Update buyer profile with extracted data
        if (user && Object.keys(extractedData).length > 0) {
          const existing = buyerProfile || {};
          const merged = { ...existing, ...extractedData };
          const { score, covered } = calculateCompleteness(merged);

          await supabase
            .from("buyer_profiles")
            .upsert({
              user_id: user.id,
              conversation_id: conversationId,
              ...extractedData,
              completeness_score: score,
              questions_covered: covered,
            }, { onConflict: "conversation_id" });
        }

        // Update conversation timestamp
        await supabase
          .from("conversations")
          .update({ updated_at: new Date().toISOString() })
          .eq("id", conversationId);

        // Auto-generate title after 3rd user message
        const userMsgCount = chatMessages.filter((m) => m.role === "user").length;
        if (userMsgCount === 3) {
          try {
            const titleModel = genAI.getGenerativeModel({ model: MODEL });
            const titleResult = await titleModel.generateContent(
              `Summarize this conversation in 5-7 words as a title. Only output the title, nothing else.\n\nConversation:\n${chatMessages.slice(0, 6).map((m) => `${m.role}: ${m.content}`).join("\n")}`
            );
            const title = titleResult.response.text().trim();
            if (title) {
              await supabase
                .from("conversations")
                .update({ title })
                .eq("id", conversationId);
            }
          } catch {
            // Title generation is non-critical
          }
        }
      } catch (error) {
        controller.error(error);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
