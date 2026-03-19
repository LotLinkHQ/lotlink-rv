import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface SeedListing {
  year: number;
  make: string;
  model: string;
  trim?: string;
  rv_type: string;
  condition: string;
  price: number;
  length_ft?: number;
  dry_weight_lbs?: number;
  gvwr_lbs?: number;
  hitch_weight_lbs?: number;
  slides?: number;
  sleeps?: number;
  city?: string;
  state?: string;
  zip?: string;
  description?: string;
  features?: Record<string, unknown>;
  vin?: string;
}

function generateSlug(listing: SeedListing, shortId: string): string {
  const parts = [
    listing.year,
    listing.make,
    listing.model,
    listing.trim,
    listing.city,
    listing.state,
    shortId,
  ].filter(Boolean);

  return parts
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function seed() {
  const dataPath = path.resolve(__dirname, "../data/seed-listings.json");
  const raw = fs.readFileSync(dataPath, "utf-8");
  const listings: SeedListing[] = JSON.parse(raw);

  console.log(`Found ${listings.length} listings to seed...`);

  let inserted = 0;
  let skipped = 0;
  let errors = 0;

  for (let i = 0; i < listings.length; i++) {
    const listing = listings[i];

    // Validate required fields
    if (!listing.year || !listing.make || !listing.model || !listing.rv_type || !listing.price) {
      console.warn(`  Skipping listing ${i + 1}: missing required fields`);
      skipped++;
      continue;
    }

    const id = crypto.randomUUID();
    const slug = generateSlug(listing, id.substring(0, 8));

    const row: Record<string, unknown> = {
      id,
      year: listing.year,
      make: listing.make,
      model: listing.model,
      trim: listing.trim || null,
      rv_type: listing.rv_type,
      condition: listing.condition || "used",
      price: listing.price,
      length_ft: listing.length_ft || null,
      dry_weight_lbs: listing.dry_weight_lbs || null,
      gvwr_lbs: listing.gvwr_lbs || null,
      hitch_weight_lbs: listing.hitch_weight_lbs || null,
      slides: listing.slides ?? 0,
      sleeps: listing.sleeps || null,
      description: listing.description || null,
      features: listing.features || {},
      city: listing.city || null,
      state: listing.state || null,
      zip: listing.zip || null,
      slug,
      status: "active",
      vin: listing.vin || null,
    };

    const { error } = await supabase.from("listings").insert(row);

    if (error) {
      console.error(`  Error on listing ${i + 1} (${listing.year} ${listing.make} ${listing.model}): ${error.message}`);
      errors++;
    } else {
      inserted++;
      console.log(`  [${inserted}/${listings.length}] Seeded: ${listing.year} ${listing.make} ${listing.model} ${listing.trim || ""}`);
    }
  }

  console.log(`\nDone: ${inserted} inserted, ${skipped} skipped, ${errors} errors`);
}

seed().catch(console.error);
