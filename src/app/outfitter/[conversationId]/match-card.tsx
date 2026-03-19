"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Caravan } from "lucide-react";

interface MatchCardProps {
  match: {
    match_score: number;
    match_reasons: string[];
    listing_snapshot: {
      title: string;
      price: number;
      rv_type: string;
      length_ft: number;
      weight_lbs: number;
      sleeps: number;
      features: string[];
      description: string;
    };
  };
}

export function MatchCard({ match }: MatchCardProps) {
  const { match_score, match_reasons, listing_snapshot } = match;
  const { title, price, rv_type, length_ft, weight_lbs, sleeps, description } = listing_snapshot;

  const scoreColor =
    match_score >= 90
      ? "bg-green-500"
      : match_score >= 75
        ? "bg-yellow-500"
        : "bg-muted-foreground";

  return (
    <Card className="overflow-hidden">
      {/* Placeholder image area */}
      <div className="h-40 bg-muted flex items-center justify-center">
        <Caravan className="h-12 w-12 text-muted-foreground/50" />
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm leading-tight">{title}</CardTitle>
          <Badge className={`${scoreColor} text-white shrink-0`}>
            {match_score}%
          </Badge>
        </div>
        <p className="text-lg font-bold">${price.toLocaleString()}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
          <span>{rv_type}</span>
          <span>&middot;</span>
          <span>{length_ft}ft</span>
          <span>&middot;</span>
          <span>{weight_lbs.toLocaleString()}lbs</span>
          <span>&middot;</span>
          <span>Sleeps {sleeps}</span>
        </div>
        <p className="text-xs text-muted-foreground">{description}</p>
        {match_reasons.length > 0 && (
          <ul className="space-y-1">
            {match_reasons.map((reason, i) => (
              <li key={i} className="text-xs text-primary flex items-start gap-1">
                <span className="mt-0.5">&#10003;</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
