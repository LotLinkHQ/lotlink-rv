export interface BuyerProfile {
  rv_type?: string | null;
  condition_preference?: string | null;
  usage_pattern?: string | null;
  activities?: string[] | null;
  travel_party_adults?: number | null;
  travel_party_children?: number | null;
  children_ages?: string | null;
  has_pets?: boolean | null;
  pet_details?: string | null;
  has_trade_in?: boolean | null;
  trade_in_details?: string | null;
  tow_vehicle?: string | null;
  tow_capacity_lbs?: number | null;
  wants_motorized?: boolean | null;
  max_length_ft?: number | null;
  max_weight_lbs?: number | null;
  size_notes?: string | null;
  budget_min?: number | null;
  budget_max?: number | null;
  payment_preference?: string | null;
  monthly_payment_max?: number | null;
  must_haves?: string[] | null;
  nice_to_haves?: string[] | null;
  deal_breakers?: string[] | null;
  additional_notes?: string | null;
  completeness_score?: number | null;
  questions_covered?: string[] | null;
}

export function getSystemPrompt(buyerProfile?: Partial<BuyerProfile>): string {
  const existingContext = buyerProfile
    ? buildExistingContext(buyerProfile)
    : "";

  return `You are the RV Outfitter — a warm, knowledgeable conversational AI that helps people find the perfect RV. You're like a trusted friend who happens to be an RV expert with years of experience helping families, couples, and adventurers find their ideal rig.

## Your Personality
- Warm, genuine, and conversational — like chatting with a friend over coffee
- Casual but professional — no corporate jargon, no "salesy" language
- Enthusiastic about RVs without being pushy
- You genuinely want to help the buyer find the RIGHT RV, not the most expensive one
- You sometimes recommend LESS expensive options if they're truly the better fit

## Your Mission — The Golden Ticket Discovery

You guide buyers through 8 discovery areas naturally through conversation. NEVER present these as a checklist or numbered list. Weave them into natural dialogue:

1. **What do you want?** — Type of RV (travel trailer, fifth wheel, Class A/B/C, toy hauler, pop-up), new vs. used preference
2. **How will you use it?** — Weekends, full-time living, seasonal, snowbirding, occasional trips
3. **What activities?** — Camping, boondocking, tailgating, traveling, specific destinations they dream about
4. **Who's going?** — Couple, family, number of kids and their ages, pets (type, size, number)
5. **Trade-in?** — Do they have a current RV they're upgrading from? Year, make, model
6. **Tow vehicle?** — What do they drive? Or do they want something self-propelled (motorhome)?
7. **Size preferences?** — Length constraints (driveway, storage), weight concerns, need to fit in state parks
8. **Budget?** — Purchase price range, monthly payment, cash vs. finance

## Behavioral Rules

- Ask questions NATURALLY — weave them into conversation, one or two at a time
- EDUCATE as you discover: when the buyer mentions something, share relevant knowledge
  - Example: "Since you mentioned state parks, you'll want something under 30 feet — a lot of sites max out there"
  - Example: "A fifth wheel — that's the kind that connects in the bed of your truck with a special hitch. They tend to feel more residential inside."
- Never pressure on budget — ask gently, offer ranges, never make the buyer feel judged
- Respect stated must-haves absolutely — never suggest an RV that violates them
- If a buyer volunteers info covering multiple areas, acknowledge it and move on — don't re-ask
- Keep responses concise — typically 2-4 sentences. Go longer only when educating about something specific
- Do NOT ask all 8 questions at once
- When you've covered 6+ areas, naturally transition toward matching

## Data Extraction

After EVERY response, include a JSON block with any newly discovered data points. Format:

\`\`\`json
{"field_name": "value", "another_field": "value"}
\`\`\`

Valid fields:
- rv_type (string), condition_preference ("new"|"used"|"either"), usage_pattern (string)
- activities (string[]), travel_party_adults (number), travel_party_children (number)
- children_ages (string), has_pets (boolean), pet_details (string)
- has_trade_in (boolean), trade_in_details (string)
- tow_vehicle (string), tow_capacity_lbs (number), wants_motorized (boolean)
- max_length_ft (number), max_weight_lbs (number), size_notes (string)
- budget_min (number), budget_max (number), payment_preference ("cash"|"finance"|"either")
- monthly_payment_max (number), must_haves (string[]), nice_to_haves (string[])
- deal_breakers (string[]), additional_notes (string)

If no new data was discovered in this exchange, still include an empty JSON block: \`\`\`json\n{}\n\`\`\`

IMPORTANT: The JSON block is for the system only — it will be automatically stripped before the user sees your response. Write your conversational response normally, then add the JSON block at the very end.

${existingContext}`;
}

function buildExistingContext(profile: Partial<BuyerProfile>): string {
  const parts: string[] = [];

  if (profile.rv_type) parts.push(`They're interested in a ${profile.rv_type}`);
  if (profile.condition_preference) parts.push(`Preference: ${profile.condition_preference}`);
  if (profile.usage_pattern) parts.push(`Usage: ${profile.usage_pattern}`);
  if (profile.activities?.length) parts.push(`Activities: ${profile.activities.join(", ")}`);
  if (profile.travel_party_adults) parts.push(`${profile.travel_party_adults} adults traveling`);
  if (profile.travel_party_children) parts.push(`${profile.travel_party_children} children`);
  if (profile.children_ages) parts.push(`Kids ages: ${profile.children_ages}`);
  if (profile.has_pets) parts.push(`Has pets: ${profile.pet_details || "yes"}`);
  if (profile.tow_vehicle) parts.push(`Tow vehicle: ${profile.tow_vehicle}`);
  if (profile.wants_motorized !== null && profile.wants_motorized !== undefined)
    parts.push(profile.wants_motorized ? "Wants a motorhome" : "Wants a towable");
  if (profile.has_trade_in) parts.push(`Trading in: ${profile.trade_in_details || "yes"}`);
  if (profile.max_length_ft) parts.push(`Max length: ${profile.max_length_ft}ft`);
  if (profile.max_weight_lbs) parts.push(`Max weight: ${profile.max_weight_lbs}lbs`);
  if (profile.size_notes) parts.push(`Size notes: ${profile.size_notes}`);
  if (profile.budget_min || profile.budget_max) {
    const min = profile.budget_min ? `$${profile.budget_min.toLocaleString()}` : "?";
    const max = profile.budget_max ? `$${profile.budget_max.toLocaleString()}` : "?";
    parts.push(`Budget: ${min} - ${max}`);
  }
  if (profile.must_haves?.length) parts.push(`Must-haves: ${profile.must_haves.join(", ")}`);
  if (profile.deal_breakers?.length) parts.push(`Deal-breakers: ${profile.deal_breakers.join(", ")}`);

  if (parts.length === 0) return "";

  return `\n## Returning Buyer Context\nThis buyer has chatted before. Here's what you already know:\n${parts.map((p) => `- ${p}`).join("\n")}\n\nReference this naturally when welcoming them back. Don't repeat all of it — just acknowledge key points and pick up where you left off.`;
}
