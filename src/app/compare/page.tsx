"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { DealScoreBadge } from "@/components/deal-score-badge";
import { RV_TYPE_LABELS } from "@/lib/marketplace/deal-score";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Caravan } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface Listing {
  id: string;
  slug: string;
  year: number;
  make: string;
  model: string;
  trim: string | null;
  rv_type: string;
  condition: string;
  price: number;
  length_ft: number | null;
  dry_weight_lbs: number | null;
  gvwr_lbs: number | null;
  hitch_weight_lbs: number | null;
  slides: number | null;
  sleeps: number | null;
  deal_score: string | null;
  features: Record<string, unknown>;
}

const SPEC_ROWS = [
  { key: "rv_type", label: "RV Type", format: (v: unknown) => RV_TYPE_LABELS[v as string] || v },
  { key: "condition", label: "Condition", format: (v: unknown) => (v as string).charAt(0).toUpperCase() + (v as string).slice(1) },
  { key: "year", label: "Year", format: (v: unknown) => v },
  { key: "price", label: "Price", format: (v: unknown) => `$${(v as number).toLocaleString()}` },
  { key: "length_ft", label: "Length", format: (v: unknown) => v ? `${v} ft` : "—" },
  { key: "dry_weight_lbs", label: "Dry Weight", format: (v: unknown) => v ? `${(v as number).toLocaleString()} lbs` : "—" },
  { key: "gvwr_lbs", label: "GVWR", format: (v: unknown) => v ? `${(v as number).toLocaleString()} lbs` : "—" },
  { key: "hitch_weight_lbs", label: "Hitch Weight", format: (v: unknown) => v ? `${(v as number).toLocaleString()} lbs` : "—" },
  { key: "slides", label: "Slides", format: (v: unknown) => v ?? "—" },
  { key: "sleeps", label: "Sleeps", format: (v: unknown) => v ?? "—" },
];

function CompareContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const ids = searchParams.get("ids")?.split(",").filter(Boolean) || [];
    if (ids.length < 2) {
      toast.error("Select 2-3 RVs to compare");
      router.push("/listings");
      return;
    }

    async function load() {
      const { data } = await supabase
        .from("listings")
        .select("*")
        .in("id", ids)
        .eq("status", "active");

      setListings((data || []) as unknown as Listing[]);
      setLoading(false);
    }
    load();
  }, [searchParams, router, supabase]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Compare RVs</h1>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          {/* Header with listing info */}
          <thead>
            <tr>
              <th className="w-40" />
              {listings.map((l) => (
                <th key={l.id} className="p-4 text-center border-b min-w-[200px]">
                  <div className="space-y-2">
                    <div className="h-32 bg-muted rounded-lg flex items-center justify-center">
                      <Caravan className="h-8 w-8 text-muted-foreground/40" />
                    </div>
                    <Link href={`/listings/${l.slug}`} className="text-sm font-semibold hover:text-primary">
                      {l.year} {l.make} {l.model}
                    </Link>
                    <div className="flex items-center justify-center gap-2">
                      <span className="font-bold">${l.price.toLocaleString()}</span>
                      <DealScoreBadge score={l.deal_score} />
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SPEC_ROWS.map((spec) => {
              const values = listings.map((l) => (l as unknown as Record<string, unknown>)[spec.key]);
              const allSame = values.every((v) => v === values[0]);

              return (
                <tr key={spec.key} className={!allSame ? "bg-yellow-50" : ""}>
                  <td className="px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                    {spec.label}
                  </td>
                  {listings.map((l) => (
                    <td key={l.id} className="px-4 py-2 text-sm text-center border-b">
                      {String(spec.format((l as unknown as Record<string, unknown>)[spec.key]) ?? "—")}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center mt-6">
        <Button variant="outline" onClick={() => router.push("/listings")}>
          Back to Search
        </Button>
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense>
      <CompareContent />
    </Suspense>
  );
}
