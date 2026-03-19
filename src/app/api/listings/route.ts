import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const supabase = await createClient();

  const page = parseInt(searchParams.get("page") || "1", 10);
  const perPage = 24;
  const offset = (page - 1) * perPage;

  const q = searchParams.get("q");
  const rvType = searchParams.get("type");
  const condition = searchParams.get("condition");
  const priceMin = searchParams.get("price_min");
  const priceMax = searchParams.get("price_max");
  const yearMin = searchParams.get("year_min");
  const yearMax = searchParams.get("year_max");
  const make = searchParams.get("make");
  const sort = searchParams.get("sort") || "newest";
  const sleepsMin = searchParams.get("sleeps_min");
  const slidesMin = searchParams.get("slides_min");

  let query = supabase
    .from("listings")
    .select("*", { count: "exact" })
    .eq("status", "active");

  // Text search
  if (q) {
    query = query.textSearch("search_vector", q, { type: "websearch" });
  }

  // Filters
  if (rvType) {
    const types = rvType.split(",");
    query = query.in("rv_type", types);
  }
  if (condition && condition !== "all") {
    query = query.eq("condition", condition);
  }
  if (priceMin) query = query.gte("price", parseInt(priceMin));
  if (priceMax) query = query.lte("price", parseInt(priceMax));
  if (yearMin) query = query.gte("year", parseInt(yearMin));
  if (yearMax) query = query.lte("year", parseInt(yearMax));
  if (make) {
    const makes = make.split(",");
    query = query.in("make", makes);
  }
  if (sleepsMin) query = query.gte("sleeps", parseInt(sleepsMin));
  if (slidesMin) query = query.gte("slides", parseInt(slidesMin));

  // Sort
  switch (sort) {
    case "price_asc":
      query = query.order("price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("price", { ascending: false });
      break;
    case "year_desc":
      query = query.order("year", { ascending: false });
      break;
    case "deal_score":
      query = query.order("deal_score", { ascending: true, nullsFirst: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  // Pagination
  query = query.range(offset, offset + perPage - 1);

  const { data: listings, count, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    listings: listings || [],
    total: count || 0,
    page,
    perPage,
    totalPages: Math.ceil((count || 0) / perPage),
  });
}
