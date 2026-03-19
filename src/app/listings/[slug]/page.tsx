import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DealScoreBadge } from "@/components/deal-score-badge";
import { RV_TYPE_LABELS, DEAL_SCORE_CONFIG } from "@/lib/marketplace/deal-score";
import { Caravan, MapPin, Ruler, Weight, BedDouble, PanelTop } from "lucide-react";
import { ListingActions } from "./listing-actions";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: listing } = await supabase
    .from("listings")
    .select("year, make, model, trim, rv_type, price, sleeps, length_ft, city, state, photos, description")
    .eq("slug", slug)
    .eq("status", "active")
    .single();

  if (!listing) return { title: "Listing Not Found" };

  const title = `${listing.year} ${listing.make} ${listing.model} ${listing.trim || ""} for Sale`;
  const typeLabel = RV_TYPE_LABELS[listing.rv_type] || listing.rv_type;
  const description = `${listing.year} ${listing.make} ${listing.model} — ${typeLabel}${listing.sleeps ? `, ${listing.sleeps} Sleeps` : ""}${listing.length_ft ? `, ${listing.length_ft} ft` : ""} — $${listing.price.toLocaleString()} in ${listing.city || ""}, ${listing.state || ""}. View photos, specs, and Deal Score.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: listing.photos?.[0] ? [listing.photos[0]] : ["/og-default.png"],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ListingDetailPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: listing } = await supabase
    .from("listings")
    .select("*")
    .eq("slug", slug)
    .eq("status", "active")
    .single();

  if (!listing) notFound();

  const typeLabel = RV_TYPE_LABELS[listing.rv_type] || listing.rv_type;
  const title = `${listing.year} ${listing.make} ${listing.model} ${listing.trim || ""}`;

  // Parse features
  const features = listing.features && typeof listing.features === "object"
    ? Object.entries(listing.features as Record<string, unknown>)
        .filter(([, v]) => v === true || typeof v === "string")
        .map(([k]) => k.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()))
    : [];

  // Schema.org JSON-LD
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Vehicle",
    name: title,
    brand: { "@type": "Brand", name: listing.make },
    model: listing.model,
    vehicleModelDate: listing.year,
    vehicleConfiguration: typeLabel,
    description: listing.description || "",
    image: listing.photos || [],
    offers: {
      "@type": "Offer",
      price: listing.price,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      itemCondition: listing.condition === "new"
        ? "https://schema.org/NewCondition"
        : "https://schema.org/UsedCondition",
    },
  };

  const dealScoreData = listing.deal_score_data as {
    fairMarketValue?: number;
    comparableCount?: number;
    percentDifference?: number;
  } | null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container mx-auto px-4 py-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Left column */}
          <div className="space-y-6">
            {/* Photo gallery */}
            <div className="bg-muted rounded-xl h-80 md:h-[420px] flex items-center justify-center">
              <Caravan className="h-20 w-20 text-muted-foreground/30" />
            </div>

            {/* Description */}
            {listing.description && (
              <div>
                <h2 className="text-lg font-semibold mb-2">Description</h2>
                <p className="text-sm text-muted-foreground whitespace-pre-line">
                  {listing.description}
                </p>
              </div>
            )}

            {/* Features */}
            {features.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-2">Features</h2>
                <div className="flex flex-wrap gap-2">
                  {features.map((f) => (
                    <span
                      key={f}
                      className="px-3 py-1 bg-muted rounded-full text-xs font-medium"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right column — specs & actions */}
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold">{title}</h1>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-3xl font-bold">${listing.price.toLocaleString()}</span>
                <DealScoreBadge score={listing.deal_score} />
              </div>
              {dealScoreData?.fairMarketValue && (
                <p className="text-xs text-muted-foreground mt-1">
                  Based on {dealScoreData.comparableCount} similar listings. Fair market value: ${dealScoreData.fairMarketValue.toLocaleString()}.
                  {dealScoreData.percentDifference !== undefined && (
                    <> This listing is {Math.abs(dealScoreData.percentDifference)}% {dealScoreData.percentDifference < 0 ? "below" : "above"} market.</>
                  )}
                </p>
              )}
            </div>

            {/* Actions */}
            <ListingActions listingId={listing.id} />

            {/* Key Specs */}
            <div className="border rounded-xl p-4 space-y-3">
              <h2 className="font-semibold">Key Specs</h2>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Caravan className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Type</p>
                    <p className="font-medium">{typeLabel}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground w-4 text-center">
                    {listing.condition === "new" ? "NEW" : "USED"}
                  </span>
                  <div>
                    <p className="text-muted-foreground text-xs">Condition</p>
                    <p className="font-medium capitalize">{listing.condition}</p>
                  </div>
                </div>
                {listing.length_ft && (
                  <div className="flex items-center gap-2">
                    <Ruler className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Length</p>
                      <p className="font-medium">{listing.length_ft} ft</p>
                    </div>
                  </div>
                )}
                {listing.dry_weight_lbs && (
                  <div className="flex items-center gap-2">
                    <Weight className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Dry Weight</p>
                      <p className="font-medium">{listing.dry_weight_lbs.toLocaleString()} lbs</p>
                    </div>
                  </div>
                )}
                {listing.sleeps && (
                  <div className="flex items-center gap-2">
                    <BedDouble className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Sleeps</p>
                      <p className="font-medium">{listing.sleeps}</p>
                    </div>
                  </div>
                )}
                {listing.slides !== null && (
                  <div className="flex items-center gap-2">
                    <PanelTop className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Slides</p>
                      <p className="font-medium">{listing.slides}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Location */}
            {(listing.city || listing.state) && (
              <div className="border rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <p className="font-semibold text-sm">{listing.city}, {listing.state}</p>
                </div>
                <div className="bg-muted rounded-lg h-40 flex items-center justify-center">
                  <span className="text-xs text-muted-foreground">Map coming soon</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
