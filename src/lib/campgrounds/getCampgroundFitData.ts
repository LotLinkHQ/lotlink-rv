import { createClient } from "@/lib/supabase/server";

export interface CampgroundFitData {
  totalCampgrounds: number;
  fitCount: number;
  fitPercentage: number;
  byType: Record<string, { fits: number; total: number }>;
  shorterComparison: {
    lengthFt: number;
    fitCount: number;
    fitPercentage: number;
    additionalCampgrounds: number;
  };
  rating: "excellent" | "good" | "limited" | "restricted";
}

export async function getCampgroundFitData(lengthFt: number): Promise<CampgroundFitData | null> {
  if (!lengthFt || lengthFt <= 0) return null;

  const supabase = await createClient();

  // Get total and fit count
  const { count: totalCount } = await supabase
    .from("campgrounds")
    .select("*", { count: "exact", head: true })
    .not("max_rv_length_ft", "is", null);

  const { count: fitCount } = await supabase
    .from("campgrounds")
    .select("*", { count: "exact", head: true })
    .gte("max_rv_length_ft", lengthFt)
    .not("max_rv_length_ft", "is", null);

  const total = totalCount || 0;
  const fits = fitCount || 0;
  const fitPercentage = total > 0 ? Math.round((fits / total) * 100) : 0;

  // Shorter comparison (5ft less)
  const shorterLength = lengthFt - 5;
  const { count: shorterFitCount } = await supabase
    .from("campgrounds")
    .select("*", { count: "exact", head: true })
    .gte("max_rv_length_ft", shorterLength)
    .not("max_rv_length_ft", "is", null);

  const shorterFits = shorterFitCount || 0;

  // By type breakdown
  const types = ["state_park", "national_park", "national_forest", "private", "county", "corps_of_engineers"];
  const byType: Record<string, { fits: number; total: number }> = {};

  for (const type of types) {
    const { count: typeTotal } = await supabase
      .from("campgrounds")
      .select("*", { count: "exact", head: true })
      .eq("type", type)
      .not("max_rv_length_ft", "is", null);

    const { count: typeFits } = await supabase
      .from("campgrounds")
      .select("*", { count: "exact", head: true })
      .eq("type", type)
      .gte("max_rv_length_ft", lengthFt)
      .not("max_rv_length_ft", "is", null);

    byType[type] = { fits: typeFits || 0, total: typeTotal || 0 };
  }

  // Rating
  let rating: CampgroundFitData["rating"];
  if (fitPercentage > 70) rating = "excellent";
  else if (fitPercentage > 40) rating = "good";
  else if (fitPercentage > 20) rating = "limited";
  else rating = "restricted";

  return {
    totalCampgrounds: total,
    fitCount: fits,
    fitPercentage,
    byType,
    shorterComparison: {
      lengthFt: shorterLength,
      fitCount: shorterFits,
      fitPercentage: total > 0 ? Math.round((shorterFits / total) * 100) : 0,
      additionalCampgrounds: shorterFits - fits,
    },
    rating,
  };
}
