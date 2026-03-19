"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tent, TreePine, MapPin } from "lucide-react";
import type { CampgroundFitData } from "@/lib/campgrounds/getCampgroundFitData";

const CAMPGROUND_TYPES: Record<string, { label: string; color: string }> = {
  state_park: { label: "State Park", color: "bg-green-500" },
  national_park: { label: "National Park", color: "bg-amber-700" },
  national_forest: { label: "National Forest", color: "bg-green-700" },
  private: { label: "Private", color: "bg-blue-500" },
  county: { label: "County", color: "bg-orange-500" },
  corps_of_engineers: { label: "Corps of Engineers", color: "bg-gray-500" },
};

export default function CampgroundFinderPage() {
  const [length, setLength] = useState(30);
  const [data, setData] = useState<CampgroundFitData | null>(null);
  const [loading, setLoading] = useState(false);

  // Compare
  const [compareMode, setCompareMode] = useState(false);
  const [lengthB, setLengthB] = useState(35);
  const [dataB, setDataB] = useState<CampgroundFitData | null>(null);

  const fetchData = useCallback(async (len: number): Promise<CampgroundFitData | null> => {
    const res = await fetch(`/api/campgrounds/fit?length=${len}`);
    if (res.ok) return res.json();
    return null;
  }, []);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      setLoading(true);
      const result = await fetchData(length);
      setData(result);

      if (compareMode) {
        const resultB = await fetchData(lengthB);
        setDataB(resultB);
      }
      setLoading(false);
    }, 300);

    return () => clearTimeout(timeout);
  }, [length, lengthB, compareMode, fetchData]);

  const ratingConfig = {
    excellent: { color: "text-green-600", label: "Excellent — fits almost everywhere" },
    good: { color: "text-blue-600", label: "Good — fits most campgrounds" },
    limited: { color: "text-orange-600", label: "Limited — many campgrounds are too small" },
    restricted: { color: "text-red-600", label: "Restricted — fits fewer campgrounds than most RVs" },
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="text-center mb-8">
        <Tent className="h-12 w-12 mx-auto text-primary mb-3" />
        <h1 className="text-3xl font-bold">Campground Fit Finder</h1>
        <p className="text-muted-foreground mt-2">
          Will your RV fit? Enter your RV length and find out how many campgrounds can accommodate it.
        </p>
      </div>

      {/* Length Input */}
      <div className="max-w-md mx-auto space-y-3 mb-8">
        <Label htmlFor="length" className="text-center block font-semibold">
          Your RV Length (ft)
        </Label>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min={15}
            max={45}
            value={length}
            onChange={(e) => setLength(parseInt(e.target.value))}
            className="flex-1"
          />
          <Input
            id="length"
            type="number"
            min={15}
            max={45}
            value={length}
            onChange={(e) => setLength(parseInt(e.target.value) || 30)}
            className="w-20 text-center"
          />
        </div>

        <button
          onClick={() => setCompareMode(!compareMode)}
          className="text-sm text-primary hover:underline"
        >
          {compareMode ? "Hide comparison" : "Compare two sizes"}
        </button>

        {compareMode && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">vs.</span>
            <input
              type="range"
              min={15}
              max={45}
              value={lengthB}
              onChange={(e) => setLengthB(parseInt(e.target.value))}
              className="flex-1"
            />
            <Input
              type="number"
              min={15}
              max={45}
              value={lengthB}
              onChange={(e) => setLengthB(parseInt(e.target.value) || 35)}
              className="w-20 text-center"
            />
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : data ? (
        <div className="space-y-6">
          {/* Summary */}
          <Card>
            <CardContent className="py-6 text-center space-y-3">
              <p className="text-lg">
                Your <span className="font-bold">{length}ft</span> RV fits in
              </p>
              <p className="text-5xl font-bold text-primary">{data.fitCount.toLocaleString()}</p>
              <p className="text-lg">
                of {data.totalCampgrounds.toLocaleString()} campgrounds ({data.fitPercentage}%)
              </p>
              <div className="h-3 bg-gray-200 rounded-full max-w-sm mx-auto overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-700"
                  style={{ width: `${data.fitPercentage}%` }}
                />
              </div>
              <p className={`text-sm font-medium ${ratingConfig[data.rating].color}`}>
                {ratingConfig[data.rating].label}
              </p>
            </CardContent>
          </Card>

          {/* Shorter comparison */}
          {data.shorterComparison.additionalCampgrounds > 0 && (
            <Card className="border-dashed">
              <CardContent className="py-4 text-center">
                <TreePine className="h-6 w-6 mx-auto text-green-600 mb-2" />
                <p className="text-sm">
                  A <span className="font-bold">{data.shorterComparison.lengthFt}ft</span> RV fits in{" "}
                  <span className="font-bold text-green-600">
                    {data.shorterComparison.additionalCampgrounds.toLocaleString()} more
                  </span>{" "}
                  campgrounds ({data.shorterComparison.fitPercentage}% total)
                </p>
              </CardContent>
            </Card>
          )}

          {/* Compare mode */}
          {compareMode && dataB && (
            <Card>
              <CardContent className="py-6 space-y-4">
                <h3 className="font-semibold text-center">Size Comparison</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{length}ft</span>
                      <span>{data.fitCount.toLocaleString()} campgrounds</span>
                    </div>
                    <div className="h-6 bg-gray-200 rounded overflow-hidden">
                      <div className="h-full bg-green-500 rounded transition-all duration-700"
                        style={{ width: `${data.fitPercentage}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{lengthB}ft</span>
                      <span>{dataB.fitCount.toLocaleString()} campgrounds</span>
                    </div>
                    <div className="h-6 bg-gray-200 rounded overflow-hidden">
                      <div className="h-full bg-orange-500 rounded transition-all duration-700"
                        style={{ width: `${dataB.fitPercentage}%` }} />
                    </div>
                  </div>
                </div>
                {data.fitCount !== dataB.fitCount && (
                  <p className="text-sm text-center font-medium">
                    The {Math.min(length, lengthB)}ft RV fits in{" "}
                    <span className="text-green-600">
                      {Math.abs(data.fitCount - dataB.fitCount).toLocaleString()} more
                    </span>{" "}
                    campgrounds than the {Math.max(length, lengthB)}ft
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* By type */}
          <Card>
            <CardContent className="py-4">
              <h3 className="font-semibold mb-3">By Campground Type</h3>
              <div className="space-y-2">
                {Object.entries(data.byType).map(([type, counts]) => (
                  <div key={type} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Badge className={`${CAMPGROUND_TYPES[type]?.color || "bg-gray-500"} text-white text-xs`}>
                        {CAMPGROUND_TYPES[type]?.label || type}
                      </Badge>
                    </div>
                    <span>
                      <span className="font-semibold">{counts.fits}</span> of {counts.total}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <MapPin className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
          <p>No campground data available yet. Run the seed script to populate campgrounds.</p>
        </div>
      )}

      {/* FAQ */}
      <div className="mt-12 space-y-6">
        <h2 className="text-xl font-bold">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            { q: "How do I measure my RV length?", a: "Measure from the front of the hitch to the rear bumper. Include any bike racks, spare tires, or ladder extensions." },
            { q: "What is a pull-through campsite?", a: "A site you can drive straight through without backing up. Essential for larger RVs and beginners." },
            { q: "Can I fit a big RV in a national park?", a: "Many national parks have strict length limits of 25-30ft. Check specific parks before traveling." },
            { q: "What is the average campground RV length limit?", a: "The average is around 30-35ft, but state parks tend to be smaller (25-30ft) and private parks larger (40ft+)." },
          ].map((faq, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm">{faq.q}</h3>
                <p className="text-sm text-muted-foreground mt-1">{faq.a}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
