"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Check } from "lucide-react";

const TIERS = [
  { id: "basic", name: "Basic", price: 299, features: ["Up to 50 listings", "Lead inbox", "Email notifications", "Public dealer profile"] },
  { id: "professional", name: "Professional", price: 599, features: ["Up to 200 listings", "Everything in Basic", "Analytics dashboard", "Priority lead delivery", "Deal Score insights"] },
  { id: "enterprise", name: "Enterprise", price: 999, features: ["Unlimited listings", "Everything in Professional", "API access", "Competitive pricing intel", "Dedicated support"] },
];

export default function DealerSignupPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    business_name: "", email: "", phone: "", website: "",
    address: "", city: "", state: "", zip: "", description: "",
  });
  const [tier, setTier] = useState("basic");
  const router = useRouter();
  const supabase = createClient();

  const updateForm = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/auth/signin?redirect=/dealer/signup");
      return;
    }

    // Create dealer via direct insert (service role would be better, but works for now)
    const slug = `${form.business_name}-${form.city}-${form.state}-${Date.now().toString(36)}`
      .toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-");

    const { data: dealer, error } = await supabase.from("dealers").insert({
      user_id: user.id,
      business_name: form.business_name,
      email: form.email || user.email,
      phone: form.phone || null,
      website: form.website || null,
      address: form.address || null,
      city: form.city || null,
      state: form.state || null,
      zip: form.zip || null,
      description: form.description || null,
      slug,
      subscription_tier: tier,
    }).select("id").single();

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    // Redirect to Stripe checkout
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dealerId: dealer.id, tier }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
    }

    toast.error("Failed to start checkout. Please try again.");
    setLoading(false);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Become a Dealer</h1>

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Business Information</CardTitle>
            <CardDescription>Tell us about your dealership</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Business Name *</Label>
              <Input value={form.business_name} onChange={(e) => updateForm("business_name", e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email *</Label>
                <Input type="email" value={form.email} onChange={(e) => updateForm("email", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={form.phone} onChange={(e) => updateForm("phone", e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>City</Label>
                <Input value={form.city} onChange={(e) => updateForm("city", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input value={form.state} onChange={(e) => updateForm("state", e.target.value)} maxLength={2} placeholder="TX" />
              </div>
            </div>
            <Button onClick={() => form.business_name ? setStep(2) : toast.error("Business name is required")} className="w-full">
              Next
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>About Your Dealership</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => updateForm("description", e.target.value)} placeholder="Tell buyers about your dealership..." />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={() => setStep(3)} className="flex-1">Next — Select Plan</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {TIERS.map((t) => (
              <Card
                key={t.id}
                className={`cursor-pointer transition-all ${tier === t.id ? "ring-2 ring-primary" : "hover:shadow-md"}`}
                onClick={() => setTier(t.id)}
              >
                <CardHeader className="text-center pb-2">
                  <CardTitle className="text-lg">{t.name}</CardTitle>
                  <p className="text-2xl font-bold">${t.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1.5">
                    {t.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs">
                        <Check className="h-3 w-3 mt-0.5 text-green-500 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
            <Button onClick={handleSubmit} className="flex-1" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Subscribe & Start
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
