"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, MessageSquare } from "lucide-react";

interface Conversation {
  id: string;
  title: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  buyer_profiles: { completeness_score: number; questions_covered: string[] }[] | null;
  conversation_messages: { count: number }[] | null;
}

export default function HistoryPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/outfitter/conversations");
      if (!res.ok) {
        router.push("/auth/signin?redirect=/outfitter/history");
        return;
      }
      const data = await res.json();
      setConversations(data.conversations || []);
      setLoading(false);
    }
    load();
  }, [router]);

  const statusColor: Record<string, string> = {
    active: "bg-green-500/10 text-green-700",
    completed: "bg-blue-500/10 text-blue-700",
    abandoned: "bg-gray-500/10 text-gray-600",
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Conversations</h1>
        <Button onClick={() => router.push("/outfitter")} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          New
        </Button>
      </div>

      {conversations.length === 0 ? (
        <div className="text-center py-12 space-y-4">
          <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">No conversations yet</p>
          <Button onClick={() => router.push("/outfitter")}>
            Start Your First Conversation
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {conversations.map((conv) => {
            const msgCount = conv.conversation_messages?.[0]?.count || 0;
            const profile = conv.buyer_profiles?.[0];
            const score = profile?.completeness_score || 0;
            const covered = profile?.questions_covered?.length || 0;

            return (
              <Link key={conv.id} href={`/outfitter/${conv.id}`}>
                <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                  <CardContent className="flex items-center justify-between py-4">
                    <div className="space-y-1">
                      <p className="font-medium text-sm">
                        {conv.title || "Untitled Conversation"}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{formatDate(conv.created_at)}</span>
                        <span>&middot;</span>
                        <span>{msgCount} messages</span>
                        <span>&middot;</span>
                        <span>{covered}/8 areas</span>
                      </div>
                    </div>
                    <Badge className={statusColor[conv.status] || ""} variant="secondary">
                      {conv.status}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
