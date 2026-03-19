"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";

const AREAS = [
  { key: "what", label: "RV Type" },
  { key: "usage", label: "Usage" },
  { key: "activities", label: "Activities" },
  { key: "party", label: "Travel Party" },
  { key: "trade_in", label: "Trade-In" },
  { key: "tow_vehicle", label: "Tow Vehicle" },
  { key: "size", label: "Size" },
  { key: "budget", label: "Budget" },
];

interface ProgressTrackerProps {
  score: number;
  covered: string[];
}

export function ProgressTracker({ score, covered }: ProgressTrackerProps) {
  const [expanded, setExpanded] = useState(false);
  const percentage = Math.round(score * 100);
  const coveredCount = covered.length;

  return (
    <div className="relative">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <div className="flex gap-0.5">
          {AREAS.map((area) => (
            <div
              key={area.key}
              className={`w-2 h-2 rounded-full transition-colors ${
                covered.includes(area.key)
                  ? "bg-primary"
                  : "bg-muted-foreground/30"
              }`}
            />
          ))}
        </div>
        <span>{coveredCount}/8</span>
      </button>

      {expanded && (
        <div className="absolute right-0 top-8 z-50 bg-popover border rounded-lg shadow-lg p-3 w-48">
          <p className="text-xs font-medium mb-2">{percentage}% Complete</p>
          <div className="space-y-1.5">
            {AREAS.map((area) => (
              <div key={area.key} className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    covered.includes(area.key) ? "bg-primary" : "bg-muted-foreground/30"
                  }`}
                />
                <span className="text-xs">{area.label}</span>
                {covered.includes(area.key) && (
                  <Badge variant="secondary" className="ml-auto text-[10px] px-1 py-0">
                    Done
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
