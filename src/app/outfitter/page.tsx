"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LoadingSkeleton } from "@/components/loading-skeleton";

export default function OutfitterPage() {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function initConversation() {
      const { data: { user } } = await supabase.auth.getUser();

      let guestSessionId: string | null = null;
      if (!user) {
        guestSessionId = localStorage.getItem("guestSessionId");
        if (!guestSessionId) {
          guestSessionId = crypto.randomUUID();
          localStorage.setItem("guestSessionId", guestSessionId);
        }
      }

      const res = await fetch("/api/outfitter/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestSessionId }),
      });

      if (!res.ok) {
        router.push("/auth/signin?redirect=/outfitter");
        return;
      }

      const data = await res.json();
      router.replace(`/outfitter/${data.conversationId}`);
    }

    initConversation();
  }, [router, supabase]);

  if (loading) {
    return <LoadingSkeleton />;
  }

  return null;
}
