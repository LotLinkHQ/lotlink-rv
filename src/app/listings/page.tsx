"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DealScoreBadge } from "@/components/deal-score-badge";
import { RV_TYPE_LABELS } from "@/lib/marketplace/deal-score";
import { Search, Grid3X3, List, ChevronLeft, ChevronRight, Caravan, SlidersHorizontal } from "lucide-react";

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
  sleeps: number | null;
  slides: number | null;
  city: string | null;
  state: string | null;
  photos: string[];
  deal_score: string | null;
}

function ListingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [view, setView] = useState<"grid" | "list">(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("listingView") as "grid" | "list") || "grid";
    }
    return "grid";
  });
  const [showFilters, setShowFilters] = useState(false);

  const page = parseInt(searchParams.get("page") || "1", 10);
  const sort = searchParams.get("sort") || "newest";

  const fetchListings = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams(searchParams.toString());
    const res = await fetch(`/api/listings?${params}`);
    if (res.ok) {
      const data = await res.json();
      setListings(data.listings);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    }
    setLoading(false);
  }, [searchParams]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    params.delete("page"); // Reset page on filter change
    router.push(`/listings?${params}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: searchQuery || null });
  };

  const setViewMode = (mode: "grid" | "list") => {
    setView(mode);
    localStorage.setItem("listingView", mode);
  };

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search RVs by make, model, keyword..."
            className="pl-9"
          />
        </div>
        <Button type="submit">Search</Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setShowFilters(!showFilters)}
          className="md:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
      </form>

      <div className="flex gap-6">
        {/* Filters sidebar */}
        <aside className={`w-64 shrink-0 space-y-4 ${showFilters ? "block" : "hidden"} md:block`}>
          <div className="space-y-3">
            <h3 className="font-semibold text-sm">RV Type</h3>
            {Object.entries(RV_TYPE_LABELS).map(([value, label]) => (
              <label key={value} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={searchParams.get("type")?.split(",").includes(value) || false}
                  onChange={(e) => {
                    const current = searchParams.get("type")?.split(",").filter(Boolean) || [];
                    const updated = e.target.checked
                      ? [...current, value]
                      : current.filter((t) => t !== value);
                    updateParams({ type: updated.length > 0 ? updated.join(",") : null });
                  }}
                  className="rounded"
                />
                {label}
              </label>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Price Range</h3>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Min"
                defaultValue={searchParams.get("price_min") || ""}
                onBlur={(e) => updateParams({ price_min: e.target.value || null })}
                className="text-sm"
              />
              <Input
                type="number"
                placeholder="Max"
                defaultValue={searchParams.get("price_max") || ""}
                onBlur={(e) => updateParams({ price_max: e.target.value || null })}
                className="text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Condition</h3>
            {["all", "new", "used"].map((c) => (
              <label key={c} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="condition"
                  checked={(searchParams.get("condition") || "all") === c}
                  onChange={() => updateParams({ condition: c === "all" ? null : c })}
                />
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </label>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Year Range</h3>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="From"
                defaultValue={searchParams.get("year_min") || ""}
                onBlur={(e) => updateParams({ year_min: e.target.value || null })}
                className="text-sm"
              />
              <Input
                type="number"
                placeholder="To"
                defaultValue={searchParams.get("year_max") || ""}
                onBlur={(e) => updateParams({ year_max: e.target.value || null })}
                className="text-sm"
              />
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/listings")}
            className="w-full"
          >
            Clear All Filters
          </Button>
        </aside>

        {/* Results */}
        <div className="flex-1">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              {loading ? "Loading..." : `Showing ${total} RVs`}
            </p>
            <div className="flex items-center gap-2">
              <select
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="text-sm border rounded px-2 py-1"
              >
                <option value="newest">Newest Listed</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="year_desc">Newest Year</option>
                <option value="deal_score">Best Deal</option>
              </select>
              <Button
                variant={view === "grid" ? "secondary" : "ghost"}
                size="icon-sm"
                onClick={() => setViewMode("grid")}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={view === "list" ? "secondary" : "ghost"}
                size="icon-sm"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Listings */}
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-72 rounded-lg" />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Caravan className="h-12 w-12 mx-auto text-muted-foreground" />
              <p className="text-muted-foreground">No RVs found</p>
              <p className="text-sm text-muted-foreground">Try broadening your filters or searching a different area</p>
            </div>
          ) : (
            <div className={view === "grid"
              ? "grid gap-4 md:grid-cols-2 lg:grid-cols-3"
              : "space-y-4"
            }>
              {listings.map((listing) => (
                <Link key={listing.id} href={`/listings/${listing.slug}`}>
                  <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                    <div className={view === "list" ? "flex" : ""}>
                      <div className={`bg-muted flex items-center justify-center ${view === "list" ? "w-48 h-36" : "h-48"}`}>
                        <Caravan className="h-10 w-10 text-muted-foreground/40" />
                      </div>
                      <CardContent className={`p-4 ${view === "list" ? "flex-1" : ""}`}>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-sm leading-tight">
                            {listing.year} {listing.make} {listing.model} {listing.trim || ""}
                          </h3>
                          <DealScoreBadge score={listing.deal_score} />
                        </div>
                        <p className="text-lg font-bold mt-1">${listing.price.toLocaleString()}</p>
                        <div className="flex flex-wrap gap-x-2 gap-y-0.5 mt-2 text-xs text-muted-foreground">
                          <span>{RV_TYPE_LABELS[listing.rv_type] || listing.rv_type}</span>
                          {listing.length_ft && <><span>&middot;</span><span>{listing.length_ft}ft</span></>}
                          {listing.sleeps && <><span>&middot;</span><span>Sleeps {listing.sleeps}</span></>}
                          {listing.slides !== null && listing.slides > 0 && <><span>&middot;</span><span>{listing.slides} Slides</span></>}
                        </div>
                        {listing.city && listing.state && (
                          <p className="text-xs text-muted-foreground mt-1">{listing.city}, {listing.state}</p>
                        )}
                      </CardContent>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => updateParams({ page: String(page - 1) })}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => updateParams({ page: String(page + 1) })}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense>
      <ListingsContent />
    </Suspense>
  );
}
