import { BuyerProfile } from "./system-prompt";

const GOLDEN_TICKET_AREAS: Record<string, (keyof BuyerProfile)[]> = {
  what: ["rv_type", "condition_preference"],
  usage: ["usage_pattern"],
  activities: ["activities"],
  party: ["travel_party_adults", "travel_party_children", "has_pets"],
  trade_in: ["has_trade_in"],
  tow_vehicle: ["tow_vehicle", "wants_motorized"],
  size: ["max_length_ft", "max_weight_lbs", "size_notes"],
  budget: ["budget_min", "budget_max", "payment_preference"],
};

const VALID_FIELDS = new Set<string>([
  "rv_type", "condition_preference", "usage_pattern", "activities",
  "travel_party_adults", "travel_party_children", "children_ages",
  "has_pets", "pet_details", "has_trade_in", "trade_in_details",
  "tow_vehicle", "tow_capacity_lbs", "wants_motorized",
  "max_length_ft", "max_weight_lbs", "size_notes",
  "budget_min", "budget_max", "payment_preference", "monthly_payment_max",
  "must_haves", "nice_to_haves", "deal_breakers", "additional_notes",
]);

export interface ExtractionResult {
  cleanContent: string;
  extractedData: Record<string, unknown>;
}

export function extractDataFromResponse(content: string): ExtractionResult {
  const jsonRegex = /```json\s*\n([\s\S]*?)\n\s*```/;
  const match = content.match(jsonRegex);

  if (!match) {
    return { cleanContent: content.trim(), extractedData: {} };
  }

  const cleanContent = content.replace(jsonRegex, "").trim();

  let extractedData: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(match[1]);
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      for (const [key, value] of Object.entries(parsed)) {
        if (!VALID_FIELDS.has(key)) continue;
        if (value === null || value === undefined) continue;
        extractedData[key] = validateField(key, value);
      }
    }
  } catch {
    // JSON parsing failed — continue with clean content
  }

  return { cleanContent, extractedData };
}

function validateField(key: string, value: unknown): unknown {
  // String fields
  const stringFields = [
    "rv_type", "condition_preference", "usage_pattern", "children_ages",
    "pet_details", "trade_in_details", "tow_vehicle", "size_notes",
    "payment_preference", "additional_notes",
  ];
  if (stringFields.includes(key)) {
    if (typeof value !== "string") return String(value);
    return value.trim().substring(0, 500);
  }

  // Integer fields
  const intFields = [
    "travel_party_adults", "travel_party_children", "tow_capacity_lbs",
    "max_length_ft", "max_weight_lbs", "budget_min", "budget_max",
    "monthly_payment_max",
  ];
  if (intFields.includes(key)) {
    const num = typeof value === "number" ? value : parseInt(String(value), 10);
    return isNaN(num) || num < 0 ? null : Math.floor(num);
  }

  // Boolean fields
  const boolFields = ["has_pets", "has_trade_in", "wants_motorized"];
  if (boolFields.includes(key)) {
    if (typeof value === "boolean") return value;
    if (value === "true") return true;
    if (value === "false") return false;
    return null;
  }

  // Array fields
  const arrayFields = ["activities", "must_haves", "nice_to_haves", "deal_breakers"];
  if (arrayFields.includes(key)) {
    if (!Array.isArray(value)) return null;
    return value.filter((v) => typeof v === "string").map((v: string) => v.trim().substring(0, 200));
  }

  return null;
}

export function calculateCompleteness(profile: Record<string, unknown>): {
  score: number;
  covered: string[];
} {
  const covered: string[] = [];

  for (const [area, fields] of Object.entries(GOLDEN_TICKET_AREAS)) {
    const hasData = fields.some((field) => {
      const val = profile[field];
      if (val === null || val === undefined) return false;
      if (Array.isArray(val)) return val.length > 0;
      if (typeof val === "string") return val.length > 0;
      return true;
    });
    if (hasData) covered.push(area);
  }

  return {
    score: covered.length / 8.0,
    covered,
  };
}
