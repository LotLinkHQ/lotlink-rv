import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { dealerId } = await request.json();

  const { data: dealer } = await supabase
    .from("dealers")
    .select("stripe_customer_id")
    .eq("id", dealerId)
    .eq("user_id", user.id)
    .single();

  if (!dealer?.stripe_customer_id) {
    return NextResponse.json({ error: "No billing account" }, { status: 404 });
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: dealer.stripe_customer_id,
    return_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dealer/dashboard`,
  });

  return NextResponse.json({ url: session.url });
}
