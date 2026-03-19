import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe, TIER_PRICES } from "@/lib/stripe";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { dealerId, tier } = await request.json();
  const priceId = TIER_PRICES[tier];

  if (!priceId) {
    return NextResponse.json({ error: "Invalid tier" }, { status: 400 });
  }

  // Get dealer record
  const { data: dealer } = await supabase
    .from("dealers")
    .select("*")
    .eq("id", dealerId)
    .eq("user_id", user.id)
    .single();

  if (!dealer) {
    return NextResponse.json({ error: "Dealer not found" }, { status: 404 });
  }

  // Create or get Stripe customer
  let customerId = dealer.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: dealer.email,
      name: dealer.business_name,
      metadata: { dealerId: dealer.id },
    });
    customerId = customer.id;

    await supabase
      .from("dealers")
      .update({ stripe_customer_id: customerId })
      .eq("id", dealer.id);
  }

  // Create Checkout Session
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dealer/dashboard?setup=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dealer/signup?canceled=true`,
    metadata: { dealerId: dealer.id, tier },
    subscription_data: {
      metadata: { dealerId: dealer.id, tier },
    },
  });

  return NextResponse.json({ url: session.url });
}
