import { NextResponse } from "next/server";
import { stripe, PRICE_TO_TIER } from "@/lib/stripe";
import { createClient } from "@supabase/supabase-js";

function getServiceSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(request: Request) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const dealerId = session.metadata?.dealerId;
      const tier = session.metadata?.tier;
      if (dealerId) {
        await getServiceSupabase().from("dealers").update({
          subscription_tier: tier || "basic",
          stripe_subscription_id: typeof session.subscription === "string" ? session.subscription : null,
          subscription_status: "active",
        }).eq("id", dealerId);

        // Update user role to dealer
        const { data: dealer } = await getServiceSupabase().from("dealers").select("user_id").eq("id", dealerId).single();
        if (dealer) {
          await getServiceSupabase().from("profiles").update({ role: "dealer" }).eq("id", dealer.user_id);
        }
      }
      break;
    }

    case "invoice.payment_succeeded": {
      const invoice = event.data.object as unknown as { subscription?: string | null };
      const subId = typeof invoice.subscription === "string" ? invoice.subscription : null;
      if (subId) {
        await getServiceSupabase().from("dealers").update({ subscription_status: "active" }).eq("stripe_subscription_id", subId);
      }
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as unknown as { subscription?: string | null };
      const subId = typeof invoice.subscription === "string" ? invoice.subscription : null;
      if (subId) {
        await getServiceSupabase().from("dealers").update({ subscription_status: "past_due" }).eq("stripe_subscription_id", subId);
      }
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object;
      await getServiceSupabase().from("dealers").update({
        subscription_status: "canceled",
        subscription_tier: "none",
      }).eq("stripe_subscription_id", subscription.id);
      break;
    }

    case "customer.subscription.updated": {
      const subscription = event.data.object;
      const priceId = subscription.items.data[0]?.price?.id;
      const tier = priceId ? PRICE_TO_TIER[priceId] : undefined;
      if (tier) {
        await getServiceSupabase().from("dealers").update({ subscription_tier: tier }).eq("stripe_subscription_id", subscription.id);
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
