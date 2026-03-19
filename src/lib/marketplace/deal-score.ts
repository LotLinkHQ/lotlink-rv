export interface DealScoreResult {
  score: "great" | "good" | "fair" | "overpriced" | null;
  fairMarketValue: number | null;
  comparableCount: number;
  percentDifference: number | null;
  reason?: string;
}

export function calculateDealScoreFromComparables(
  price: number,
  comparablePrices: number[]
): DealScoreResult {
  if (comparablePrices.length < 3) {
    return {
      score: null,
      fairMarketValue: null,
      comparableCount: comparablePrices.length,
      percentDifference: null,
      reason: "insufficient_data",
    };
  }

  // Calculate median
  const sorted = [...comparablePrices].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 !== 0
      ? sorted[mid]
      : Math.round((sorted[mid - 1] + sorted[mid]) / 2);

  const percentDiff = ((price - median) / median) * 100;

  let score: "great" | "good" | "fair" | "overpriced";
  if (percentDiff < -10) {
    score = "great";
  } else if (percentDiff < -5) {
    score = "good";
  } else if (percentDiff <= 10) {
    score = "fair";
  } else {
    score = "overpriced";
  }

  return {
    score,
    fairMarketValue: median,
    comparableCount: comparablePrices.length,
    percentDifference: Math.round(percentDiff * 10) / 10,
  };
}

export const DEAL_SCORE_CONFIG = {
  great: { label: "Great Deal", color: "bg-green-500 text-white" },
  good: { label: "Good Deal", color: "bg-blue-500 text-white" },
  fair: { label: "Fair Price", color: "bg-yellow-500 text-white" },
  overpriced: { label: "Overpriced", color: "bg-red-500 text-white" },
} as const;

export const RV_TYPE_LABELS: Record<string, string> = {
  travel_trailer: "Travel Trailer",
  fifth_wheel: "Fifth Wheel",
  class_a: "Class A Motorhome",
  class_b: "Class B Van",
  class_c: "Class C Motorhome",
  pop_up: "Pop-Up Camper",
  toy_hauler: "Toy Hauler",
  truck_camper: "Truck Camper",
};
