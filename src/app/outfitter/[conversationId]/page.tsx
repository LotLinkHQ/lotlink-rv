"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Send, Loader2, Caravan, Plus, History, Star } from "lucide-react";
import { ProgressTracker } from "./progress-tracker";
import { MatchCard } from "./match-card";

interface Message {
  id?: string;
  role: "user" | "assistant";
  content: string;
}

interface MatchData {
  match_score: number;
  match_reasons: string[];
  listing_snapshot: {
    title: string;
    price: number;
    rv_type: string;
    length_ft: number;
    weight_lbs: number;
    sleeps: number;
    features: string[];
    description: string;
  };
}

export default function ConversationPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const router = useRouter();
  const supabase = createClient();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [profile, setProfile] = useState<{ completeness_score: number; questions_covered: string[] }>({
    completeness_score: 0,
    questions_covered: [],
  });
  const [matches, setMatches] = useState<MatchData[]>([]);
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [ratingFeedback, setRatingFeedback] = useState("");
  const [hasRated, setHasRated] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streaming]);

  // Load existing messages
  useEffect(() => {
    async function loadConversation() {
      const res = await fetch(`/api/outfitter/conversations/${conversationId}/messages`);
      if (!res.ok) {
        router.push("/outfitter");
        return;
      }
      const data = await res.json();
      setMessages(data.messages || []);
      setLoading(false);

      // Load profile progress
      const profileRes = await fetch(`/api/outfitter/conversations/${conversationId}/profile`);
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setProfile({
          completeness_score: profileData.completeness_score || 0,
          questions_covered: profileData.questions_covered || [],
        });
      }

      // Load existing matches
      const matchesRes = await fetch(`/api/outfitter/conversations/${conversationId}/matches`);
      if (matchesRes.ok) {
        const matchesData = await matchesRes.json();
        if (matchesData.matches?.length > 0) {
          setMatches(matchesData.matches.map((m: MatchData & { listing_snapshot: MatchData["listing_snapshot"] }) => ({
            match_score: m.match_score,
            match_reasons: m.match_reasons,
            listing_snapshot: m.listing_snapshot,
          })));
        }
      }
    }

    loadConversation();
  }, [conversationId, router]);

  const fetchProfile = useCallback(async () => {
    const res = await fetch(`/api/outfitter/conversations/${conversationId}/profile`);
    if (res.ok) {
      const data = await res.json();
      setProfile({
        completeness_score: data.completeness_score || 0,
        questions_covered: data.questions_covered || [],
      });

      // Check if ready for matches
      if (data.completeness_score >= 0.75 && matches.length === 0) {
        try {
          const matchRes = await fetch(`/api/outfitter/conversations/${conversationId}/matches`, {
            method: "POST",
          });
          if (matchRes.ok) {
            const matchData = await matchRes.json();
            setMatches(matchData.matches);
            setTimeout(() => setShowRating(true), 3000);
          }
        } catch {
          // Match generation is non-critical
        }
      }
    }
  }, [conversationId, matches.length]);

  const sendMessage = async () => {
    if (!input.trim() || sending || streaming) return;

    const userMessage = input.trim();
    setInput("");
    setSending(true);

    // Add user message to UI immediately
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);

    // Get guest session if not authenticated
    const { data: { user } } = await supabase.auth.getUser();
    const guestSessionId = !user ? localStorage.getItem("guestSessionId") : undefined;

    try {
      const res = await fetch(`/api/outfitter/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMessage, guestSessionId }),
      });

      if (!res.ok) {
        const error = await res.json();
        if (error.error === "guest_limit_reached") {
          toast.error("Create a free account to continue the conversation!", {
            action: {
              label: "Sign Up",
              onClick: () => router.push(`/auth/signup?redirect=/outfitter/${conversationId}`),
            },
          });
          setSending(false);
          return;
        }
        toast.error("Failed to send message");
        setSending(false);
        return;
      }

      // Stream the response
      setStreaming(true);
      setSending(false);
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let fullText = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          fullText += chunk;

          // Strip JSON extraction block in real-time
          const cleanText = fullText.replace(/```json\s*\n[\s\S]*?(\n\s*```|$)/, "").trim();

          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: "assistant", content: cleanText };
            return updated;
          });
        }
      }

      setStreaming(false);

      // Refresh profile after each exchange
      await fetchProfile();
    } catch {
      toast.error("Something went wrong. Please try again.");
      setSending(false);
      setStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const submitRating = async () => {
    if (rating === 0) return;

    const res = await fetch(`/api/outfitter/conversations/${conversationId}/rating`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, feedback: ratingFeedback || undefined }),
    });

    if (res.ok) {
      setHasRated(true);
      toast.success("Thank you for your feedback!");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col h-[calc(100vh-4rem)]">
        <div className="flex-1 p-4 space-y-4">
          <Skeleton className="h-16 w-3/4" />
          <Skeleton className="h-12 w-1/2 ml-auto" />
          <Skeleton className="h-16 w-3/4" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Header bar */}
      <div className="border-b px-4 py-2 flex items-center justify-between bg-background">
        <div className="flex items-center gap-2">
          <Caravan className="h-5 w-5 text-primary" />
          <span className="font-semibold text-sm">RV Outfitter</span>
        </div>
        <div className="flex items-center gap-2">
          <ProgressTracker
            score={profile.completeness_score}
            covered={profile.questions_covered}
          />
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => router.push("/outfitter/history")}
            title="Conversation History"
          >
            <History className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => router.push("/outfitter")}
            title="New Conversation"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                  RV
                </AvatarFallback>
              </Avatar>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted"
              }`}
            >
              {msg.content || (streaming && i === messages.length - 1 && (
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-current rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.15s]" />
                  <span className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.3s]" />
                </span>
              ))}
            </div>
          </div>
        ))}

        {/* Match Cards */}
        {matches.length > 0 && (
          <div className="space-y-4 py-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {matches.map((match, i) => (
                <MatchCard key={i} match={match} />
              ))}
            </div>

            {/* Rating */}
            {showRating && !hasRated && (
              <div className="bg-muted rounded-xl p-4 space-y-3 max-w-md mx-auto">
                <p className="text-sm font-medium text-center">
                  How was your experience with the RV Outfitter?
                </p>
                <div className="flex justify-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <>
                    <Textarea
                      placeholder="Tell us more (optional)"
                      value={ratingFeedback}
                      onChange={(e) => setRatingFeedback(e.target.value)}
                      className="text-sm"
                      rows={2}
                    />
                    <Button onClick={submitRating} size="sm" className="w-full">
                      Submit
                    </Button>
                  </>
                )}
              </div>
            )}
            {hasRated && (
              <p className="text-center text-sm text-muted-foreground">
                Thank you for your feedback!
              </p>
            )}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div className="border-t bg-background px-4 py-3">
        <div className="flex items-end gap-2 max-w-3xl mx-auto">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tell me about your dream RV..."
            className="min-h-[44px] max-h-[120px] resize-none text-sm"
            rows={1}
            disabled={sending || streaming}
          />
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || sending || streaming}
            size="icon"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
