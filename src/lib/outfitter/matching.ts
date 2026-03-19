import { BuyerProfile } from "./system-prompt";

export interface MatchResult {
  listing_id: string | null;
  match_score: number;
  match_reasons: string[];
  listing_snapshot: Record<string, unknown>;
}

// Seed/mock listings for early launch when no real listings exist
const SEED_LISTINGS = [
  {
    id: "seed-1",
    title: "2024 Jayco Jay Flight 28BHS",
    rv_type: "travel trailer",
    condition: "new",
    price: 34995,
    length_ft: 28,
    weight_lbs: 6500,
    sleeps: 8,
    features: ["bunk beds", "outdoor kitchen", "power awning", "slide-out"],
    image_url: null,
    description: "Family-friendly bunkhouse with spacious living area and outdoor kitchen.",
  },
  {
    id: "seed-2",
    title: "2023 Grand Design Imagine 2800BH",
    rv_type: "travel trailer",
    condition: "new",
    price: 42500,
    length_ft: 33,
    weight_lbs: 7200,
    sleeps: 10,
    features: ["bunk beds", "outdoor kitchen", "two slide-outs", "theater seating", "pantry"],
    image_url: null,
    description: "Premium bunkhouse with residential feel and tons of storage.",
  },
  {
    id: "seed-3",
    title: "2022 Airstream Basecamp 20X",
    rv_type: "travel trailer",
    condition: "used",
    price: 38000,
    length_ft: 20,
    weight_lbs: 3800,
    sleeps: 2,
    features: ["off-road capable", "solar panels", "wet bath", "compact"],
    image_url: null,
    description: "Adventure-ready compact trailer for couples who love boondocking.",
  },
  {
    id: "seed-4",
    title: "2024 Tiffin Allegro Open Road 32SA",
    rv_type: "Class A",
    condition: "new",
    price: 189000,
    length_ft: 34,
    weight_lbs: 22000,
    sleeps: 6,
    features: ["full-body paint", "residential fridge", "king bed", "washer/dryer prep", "leveling jacks"],
    image_url: null,
    description: "Luxury Class A with full-body paint and residential amenities.",
  },
  {
    id: "seed-5",
    title: "2023 Winnebago View 24D",
    rv_type: "Class C",
    condition: "new",
    price: 145000,
    length_ft: 25,
    weight_lbs: 11000,
    sleeps: 4,
    features: ["Mercedes Sprinter chassis", "solar ready", "murphy bed", "swivel cab seats"],
    image_url: null,
    description: "Nimble Class C on a Mercedes Sprinter — drives like a van, lives like a home.",
  },
  {
    id: "seed-6",
    title: "2021 Forest River Rockwood 2891BH",
    rv_type: "travel trailer",
    condition: "used",
    price: 27500,
    length_ft: 31,
    weight_lbs: 7400,
    sleeps: 8,
    features: ["bunk beds", "outdoor kitchen", "two entry doors", "slide-out"],
    image_url: null,
    description: "Great value bunkhouse — perfect family starter at a budget-friendly price.",
  },
  {
    id: "seed-7",
    title: "2024 Keystone Montana 3855BR",
    rv_type: "fifth wheel",
    condition: "new",
    price: 78000,
    length_ft: 41,
    weight_lbs: 13500,
    sleeps: 8,
    features: ["bunk room", "fireplace", "king bed", "six-point leveling", "theater seating"],
    image_url: null,
    description: "Spacious fifth wheel with dedicated bunk room and residential feel.",
  },
  {
    id: "seed-8",
    title: "2022 nuCamp T@B 400 Boondock",
    rv_type: "travel trailer",
    condition: "used",
    price: 32000,
    length_ft: 18,
    weight_lbs: 3200,
    sleeps: 2,
    features: ["solar panels", "lithium batteries", "wet bath", "compact", "off-grid ready"],
    image_url: null,
    description: "Boutique boondocking trailer with premium off-grid capabilities.",
  },
];

export function generateMatches(profile: BuyerProfile): MatchResult[] {
  const scored = SEED_LISTINGS.map((listing) => {
    let score = 50; // Base score
    const reasons: string[] = [];

    // RV type match
    if (profile.rv_type) {
      const profileType = profile.rv_type.toLowerCase();
      const listingType = listing.rv_type.toLowerCase();
      if (listingType.includes(profileType) || profileType.includes(listingType)) {
        score += 15;
        reasons.push(`Matches your interest in a ${listing.rv_type}`);
      } else {
        score -= 20;
      }
    }

    // Condition match
    if (profile.condition_preference && profile.condition_preference !== "either") {
      if (listing.condition === profile.condition_preference) {
        score += 5;
      } else {
        score -= 10;
      }
    }

    // Budget match
    if (profile.budget_max) {
      const tolerance = profile.budget_max * 0.1;
      if (listing.price <= profile.budget_max) {
        score += 15;
        reasons.push(`$${listing.price.toLocaleString()} is within your budget`);
      } else if (listing.price <= profile.budget_max + tolerance) {
        score += 5;
        reasons.push(`$${listing.price.toLocaleString()} is slightly above budget but close`);
      } else {
        score -= 20;
      }
    }
    if (profile.budget_min && listing.price < profile.budget_min * 0.8) {
      score -= 10;
    }

    // Length match
    if (profile.max_length_ft) {
      if (listing.length_ft <= profile.max_length_ft) {
        score += 10;
        reasons.push(`At ${listing.length_ft}ft, fits within your ${profile.max_length_ft}ft limit`);
      } else {
        score -= 15;
      }
    }

    // Weight match
    if (profile.max_weight_lbs || profile.tow_capacity_lbs) {
      const maxWeight = profile.max_weight_lbs || profile.tow_capacity_lbs || 99999;
      if (listing.weight_lbs <= maxWeight) {
        score += 10;
        reasons.push(`${listing.weight_lbs.toLocaleString()}lbs is within your towing capacity`);
      } else {
        score -= 20;
      }
    }

    // Party size / sleeps
    const totalParty = (profile.travel_party_adults || 0) + (profile.travel_party_children || 0);
    if (totalParty > 0) {
      if (listing.sleeps >= totalParty) {
        score += 10;
        reasons.push(`Sleeps ${listing.sleeps} — room for your group of ${totalParty}`);
      } else {
        score -= 15;
      }
    }

    // Must-haves
    if (profile.must_haves?.length) {
      for (const must of profile.must_haves) {
        const found = listing.features.some((f) =>
          f.toLowerCase().includes(must.toLowerCase())
        );
        if (found) {
          score += 20;
          reasons.push(`Has the ${must} you wanted`);
        }
      }
    }

    // Nice-to-haves
    if (profile.nice_to_haves?.length) {
      for (const nice of profile.nice_to_haves) {
        const found = listing.features.some((f) =>
          f.toLowerCase().includes(nice.toLowerCase())
        );
        if (found) {
          score += 5;
          reasons.push(`Bonus: includes ${nice}`);
        }
      }
    }

    // Deal breakers (negative)
    if (profile.deal_breakers?.length) {
      for (const breaker of profile.deal_breakers) {
        const found = listing.features.some((f) =>
          f.toLowerCase().includes(breaker.toLowerCase())
        );
        if (found) {
          score -= 50;
        }
      }
    }

    // Motorized preference
    if (profile.wants_motorized !== null && profile.wants_motorized !== undefined) {
      const isMotorized = ["Class A", "Class B", "Class C"].includes(listing.rv_type);
      if (profile.wants_motorized === isMotorized) {
        score += 5;
      } else {
        score -= 15;
      }
    }

    // Clamp score
    score = Math.max(0, Math.min(100, score));

    return {
      listing_id: listing.id,
      match_score: score,
      match_reasons: reasons.slice(0, 4),
      listing_snapshot: {
        title: listing.title,
        rv_type: listing.rv_type,
        condition: listing.condition,
        price: listing.price,
        length_ft: listing.length_ft,
        weight_lbs: listing.weight_lbs,
        sleeps: listing.sleeps,
        features: listing.features,
        description: listing.description,
        image_url: listing.image_url,
      },
    };
  });

  // Sort by score descending, return top 3
  scored.sort((a, b) => b.match_score - a.match_score);
  return scored.slice(0, 3).filter((m) => m.match_score > 30);
}
