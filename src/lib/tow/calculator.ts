export interface TowVehicle {
  max_tow_capacity_lbs: number;
  payload_capacity_lbs: number;
  gvwr_lbs: number;
}

export interface TowListing {
  rv_type: string;
  dry_weight_lbs?: number | null;
  gvwr_lbs?: number | null;
  hitch_weight_lbs?: number | null;
}

export interface TowResult {
  towCapacityUsagePercent: number;
  tongueWeightLbs: number;
  payloadRemainingLbs: number;
  payloadUsagePercent: number;
  status: "safe" | "caution" | "warning" | "danger" | "over_limit" | "motorhome";
  canTow: boolean;
  marginLbs: number;
  trailerWeightLbs: number;
  isEstimated: boolean;
}

const MOTORHOME_TYPES = ["class_a", "class_b", "class_c"];

export function calculateTowCompatibility(
  vehicle: TowVehicle,
  listing: TowListing
): TowResult {
  if (MOTORHOME_TYPES.includes(listing.rv_type)) {
    return {
      towCapacityUsagePercent: 0,
      tongueWeightLbs: 0,
      payloadRemainingLbs: vehicle.payload_capacity_lbs,
      payloadUsagePercent: 0,
      status: "motorhome",
      canTow: true,
      marginLbs: vehicle.max_tow_capacity_lbs,
      trailerWeightLbs: 0,
      isEstimated: false,
    };
  }

  const isEstimated = !listing.gvwr_lbs;
  const trailerWeight = listing.gvwr_lbs || Math.round((listing.dry_weight_lbs || 0) * 1.15);

  if (!trailerWeight) {
    return {
      towCapacityUsagePercent: 0,
      tongueWeightLbs: 0,
      payloadRemainingLbs: vehicle.payload_capacity_lbs,
      payloadUsagePercent: 0,
      status: "safe",
      canTow: true,
      marginLbs: vehicle.max_tow_capacity_lbs,
      trailerWeightLbs: 0,
      isEstimated: true,
    };
  }

  const isFifthWheel = listing.rv_type === "fifth_wheel";
  const tongueWeightPercent = isFifthWheel ? 0.2 : 0.12;
  const tongueWeightLbs = listing.hitch_weight_lbs || Math.round(trailerWeight * tongueWeightPercent);

  const towCapacityUsagePercent = Math.round((trailerWeight / vehicle.max_tow_capacity_lbs) * 100);
  const payloadUsagePercent = Math.round((tongueWeightLbs / vehicle.payload_capacity_lbs) * 100);
  const payloadRemainingLbs = vehicle.payload_capacity_lbs - tongueWeightLbs;
  const marginLbs = vehicle.max_tow_capacity_lbs - trailerWeight;

  const maxUsage = Math.max(towCapacityUsagePercent, payloadUsagePercent);
  let status: TowResult["status"];
  if (maxUsage > 100) status = "over_limit";
  else if (maxUsage > 95) status = "danger";
  else if (maxUsage > 90) status = "warning";
  else if (maxUsage > 80) status = "caution";
  else status = "safe";

  return {
    towCapacityUsagePercent,
    tongueWeightLbs,
    payloadRemainingLbs,
    payloadUsagePercent,
    status,
    canTow: towCapacityUsagePercent <= 100 && payloadUsagePercent <= 100,
    marginLbs,
    trailerWeightLbs: trailerWeight,
    isEstimated,
  };
}
