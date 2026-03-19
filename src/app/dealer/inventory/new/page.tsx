"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const RV_TYPES = [
  { value: "travel_trailer", label: "Travel Trailer" },
  { value: "fifth_wheel", label: "Fifth Wheel" },
  { value: "class_a", label: "Class A" },
  { value: "class_b", label: "Class B" },
  { value: "class_c", label: "Class C" },
  { value: "toy_hauler", label: "Toy Hauler" },
  { value: "pop_up", label: "Pop-Up" },
  { value: "truck_camper", label: "Truck Camper" },
];

export default function NewListingPage() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    year: "", make: "", model: "", trim: "", rv_type: "travel_trailer",
    condition: "new", price: "", msrp: "", length_ft: "", dry_weight_lbs: "",
    gvwr_lbs: "", hitch_weight_lbs: "", slides: "", sleeps: "",
    description: "", city: "", state: "", zip: "",
  });
  const router = useRouter();
  const supabase = createClient();

  const update = (field: string, value: string) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.year || !form.make || !form.model || !form.price) {
      toast.error("Year, make, model, and price are required");
      return;
    }

    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/auth/signin"); return; }

    const { data: dealer } = await supabase
      .from("dealers")
      .select("id, city, state, zip")
      .eq("user_id", user.id)
      .single();

    if (!dealer) { toast.error("Dealer account not found"); setLoading(false); return; }

    const id = crypto.randomUUID();
    const slug = `${form.year}-${form.make}-${form.model}-${form.trim || ""}-${form.city || dealer.city || ""}-${form.state || dealer.state || ""}-${id.substring(0, 8)}`
      .toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-");

    const { error } = await supabase.from("listings").insert({
      id,
      dealer_id: dealer.id,
      year: parseInt(form.year),
      make: form.make,
      model: form.model,
      trim: form.trim || null,
      rv_type: form.rv_type,
      condition: form.condition,
      price: parseInt(form.price),
      msrp: form.msrp ? parseInt(form.msrp) : null,
      length_ft: form.length_ft ? parseFloat(form.length_ft) : null,
      dry_weight_lbs: form.dry_weight_lbs ? parseInt(form.dry_weight_lbs) : null,
      gvwr_lbs: form.gvwr_lbs ? parseInt(form.gvwr_lbs) : null,
      hitch_weight_lbs: form.hitch_weight_lbs ? parseInt(form.hitch_weight_lbs) : null,
      slides: form.slides ? parseInt(form.slides) : 0,
      sleeps: form.sleeps ? parseInt(form.sleeps) : null,
      description: form.description || null,
      city: form.city || dealer.city || null,
      state: form.state || dealer.state || null,
      zip: form.zip || dealer.zip || null,
      slug,
      status: "active",
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    toast.success("Listing created!");
    router.push("/dealer/inventory");
  };

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Add New Listing</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">Basic Info</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Year *</Label><Input type="number" value={form.year} onChange={(e) => update("year", e.target.value)} required /></div>
              <div className="space-y-2"><Label>Make *</Label><Input value={form.make} onChange={(e) => update("make", e.target.value)} required /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Model *</Label><Input value={form.model} onChange={(e) => update("model", e.target.value)} required /></div>
              <div className="space-y-2"><Label>Trim</Label><Input value={form.trim} onChange={(e) => update("trim", e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>RV Type *</Label>
                <select value={form.rv_type} onChange={(e) => update("rv_type", e.target.value)} className="w-full border rounded px-3 py-2 text-sm">
                  {RV_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Condition *</Label>
                <select value={form.condition} onChange={(e) => update("condition", e.target.value)} className="w-full border rounded px-3 py-2 text-sm">
                  <option value="new">New</option>
                  <option value="used">Used</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Pricing & Specs</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Price *</Label><Input type="number" value={form.price} onChange={(e) => update("price", e.target.value)} required /></div>
              <div className="space-y-2"><Label>MSRP</Label><Input type="number" value={form.msrp} onChange={(e) => update("msrp", e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label>Length (ft)</Label><Input type="number" step="0.1" value={form.length_ft} onChange={(e) => update("length_ft", e.target.value)} /></div>
              <div className="space-y-2"><Label>Sleeps</Label><Input type="number" value={form.sleeps} onChange={(e) => update("sleeps", e.target.value)} /></div>
              <div className="space-y-2"><Label>Slides</Label><Input type="number" value={form.slides} onChange={(e) => update("slides", e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label>Dry Weight (lbs)</Label><Input type="number" value={form.dry_weight_lbs} onChange={(e) => update("dry_weight_lbs", e.target.value)} /></div>
              <div className="space-y-2"><Label>GVWR (lbs)</Label><Input type="number" value={form.gvwr_lbs} onChange={(e) => update("gvwr_lbs", e.target.value)} /></div>
              <div className="space-y-2"><Label>Hitch Weight</Label><Input type="number" value={form.hitch_weight_lbs} onChange={(e) => update("hitch_weight_lbs", e.target.value)} /></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Details & Location</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => update("description", e.target.value)} rows={4} /></div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label>City</Label><Input value={form.city} onChange={(e) => update("city", e.target.value)} /></div>
              <div className="space-y-2"><Label>State</Label><Input value={form.state} onChange={(e) => update("state", e.target.value)} maxLength={2} /></div>
              <div className="space-y-2"><Label>ZIP</Label><Input value={form.zip} onChange={(e) => update("zip", e.target.value)} maxLength={5} /></div>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Create Listing
        </Button>
      </form>
    </div>
  );
}
