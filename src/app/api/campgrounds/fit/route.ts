import { NextResponse } from "next/server";
import { getCampgroundFitData } from "@/lib/campgrounds/getCampgroundFitData";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lengthStr = searchParams.get("length");

  if (!lengthStr) {
    return NextResponse.json({ error: "length parameter required" }, { status: 400 });
  }

  const length = parseInt(lengthStr, 10);
  if (isNaN(length) || length < 10 || length > 60) {
    return NextResponse.json({ error: "length must be between 10 and 60" }, { status: 400 });
  }

  const data = await getCampgroundFitData(length);

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, max-age=86400",
    },
  });
}
