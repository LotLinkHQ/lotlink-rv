import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const supabase = await createClient();

  const year = searchParams.get("year");
  const make = searchParams.get("make");
  const model = searchParams.get("model");

  // Get distinct values for cascading selects
  if (!year && !make && !model) {
    const { data } = await supabase
      .from("tow_vehicle_specs")
      .select("year")
      .order("year", { ascending: false });
    const years = [...new Set((data || []).map((d) => d.year))];
    return NextResponse.json({ years });
  }

  if (year && !make) {
    const { data } = await supabase
      .from("tow_vehicle_specs")
      .select("make")
      .eq("year", parseInt(year))
      .order("make");
    const makes = [...new Set((data || []).map((d) => d.make))];
    return NextResponse.json({ makes });
  }

  if (year && make && !model) {
    const { data } = await supabase
      .from("tow_vehicle_specs")
      .select("model")
      .eq("year", parseInt(year))
      .eq("make", make)
      .order("model");
    const models = [...new Set((data || []).map((d) => d.model))];
    return NextResponse.json({ models });
  }

  if (year && make && model) {
    const { data } = await supabase
      .from("tow_vehicle_specs")
      .select("*")
      .eq("year", parseInt(year))
      .eq("make", make)
      .eq("model", model)
      .order("trim");
    return NextResponse.json({ trims: data || [] });
  }

  return NextResponse.json({ error: "Invalid params" }, { status: 400 });
}
