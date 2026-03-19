import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    _stripe = new Stripe(key, {
      apiVersion: "2026-02-25.clover",
    });
  }
  return _stripe;
}

// For backwards compat — lazy accessor
export const stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    return (getStripe() as unknown as Record<string | symbol, unknown>)[prop];
  },
});

export const TIER_PRICES: Record<string, string> = {
  basic: process.env.STRIPE_PRICE_BASIC || "",
  professional: process.env.STRIPE_PRICE_PROFESSIONAL || "",
  enterprise: process.env.STRIPE_PRICE_ENTERPRISE || "",
};

export const PRICE_TO_TIER: Record<string, string> = Object.fromEntries(
  Object.entries(TIER_PRICES).map(([tier, priceId]) => [priceId, tier])
);
