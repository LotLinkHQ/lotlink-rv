"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateTowCompatibility, type TowVehicle } from "@/lib/tow/calculator";
import { Truck, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

export default function TowMatchPage() {
  const [vehicle, setVehicle] = useState<TowVehicle | null>(null);
  const [towCapacity, setTowCapacity] = useState("");
  const [payloadCapacity, setPayloadCapacity] = useState("");
  const [rvWeight, setRvWeight] = useState("");
  const [rvType, setRvType] = useState("travel_trailer");

  const handleSetVehicle = () => {
    const tow = parseInt(towCapacity);
    const payload = parseInt(payloadCapacity);
    if (isNaN(tow) || isNaN(payload)) return;
    setVehicle({ max_tow_capacity_lbs: tow, payload_capacity_lbs: payload, gvwr_lbs: 0 });
  };

  const result = vehicle && rvWeight
    ? calculateTowCompatibility(vehicle, {
        rv_type: rvType,
        gvwr_lbs: parseInt(rvWeight) || undefined,
      })
    : null;

  const statusConfig = {
    safe: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50", label: "Safe to Tow" },
    caution: { icon: AlertTriangle, color: "text-yellow-500", bg: "bg-yellow-50", label: "Caution — Close to Limit" },
    warning: { icon: AlertTriangle, color: "text-orange-500", bg: "bg-orange-50", label: "Warning — Very Close" },
    danger: { icon: XCircle, color: "text-red-500", bg: "bg-red-50", label: "Danger — At Limit" },
    over_limit: { icon: XCircle, color: "text-red-600", bg: "bg-red-100", label: "Over Limit" },
    motorhome: { icon: Truck, color: "text-blue-500", bg: "bg-blue-50", label: "Motorhome — No Towing Needed" },
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="text-center mb-8">
        <Truck className="h-12 w-12 mx-auto text-primary mb-3" />
        <h1 className="text-3xl font-bold">Can My Truck Tow This?</h1>
        <p className="text-muted-foreground mt-2">
          Enter your vehicle&apos;s tow specs and an RV weight to check compatibility.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Vehicle Input */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your Tow Vehicle</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="towCapacity">Max Tow Capacity (lbs)</Label>
              <Input
                id="towCapacity"
                type="number"
                placeholder="e.g., 11500"
                value={towCapacity}
                onChange={(e) => setTowCapacity(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payloadCapacity">Payload Capacity (lbs)</Label>
              <Input
                id="payloadCapacity"
                type="number"
                placeholder="e.g., 1800"
                value={payloadCapacity}
                onChange={(e) => setPayloadCapacity(e.target.value)}
              />
            </div>
            <Button onClick={handleSetVehicle} className="w-full">
              Set Vehicle
            </Button>
            {vehicle && (
              <p className="text-sm text-green-600">
                Vehicle set: {vehicle.max_tow_capacity_lbs.toLocaleString()} lbs tow / {vehicle.payload_capacity_lbs.toLocaleString()} lbs payload
              </p>
            )}
          </CardContent>
        </Card>

        {/* RV Input */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">RV to Check</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rvType">RV Type</Label>
              <select
                id="rvType"
                value={rvType}
                onChange={(e) => setRvType(e.target.value)}
                className="w-full border rounded px-3 py-2 text-sm"
              >
                <option value="travel_trailer">Travel Trailer</option>
                <option value="fifth_wheel">Fifth Wheel</option>
                <option value="toy_hauler">Toy Hauler</option>
                <option value="pop_up">Pop-Up</option>
                <option value="truck_camper">Truck Camper</option>
                <option value="class_a">Class A (Motorhome)</option>
                <option value="class_b">Class B (Van)</option>
                <option value="class_c">Class C (Motorhome)</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rvWeight">RV GVWR or Loaded Weight (lbs)</Label>
              <Input
                id="rvWeight"
                type="number"
                placeholder="e.g., 8500"
                value={rvWeight}
                onChange={(e) => setRvWeight(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Result */}
      {result && (
        <Card className={`mt-6 ${statusConfig[result.status].bg}`}>
          <CardContent className="py-6 text-center space-y-4">
            {(() => {
              const Icon = statusConfig[result.status].icon;
              return <Icon className={`h-12 w-12 mx-auto ${statusConfig[result.status].color}`} />;
            })()}
            <h2 className={`text-2xl font-bold ${statusConfig[result.status].color}`}>
              {statusConfig[result.status].label}
            </h2>

            {result.status !== "motorhome" && (
              <>
                {/* Tow capacity meter */}
                <div className="space-y-2 max-w-md mx-auto">
                  <div className="flex justify-between text-sm">
                    <span>Tow Capacity</span>
                    <span className="font-bold">{result.towCapacityUsagePercent}%</span>
                  </div>
                  <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        result.towCapacityUsagePercent > 100 ? "bg-red-500" :
                        result.towCapacityUsagePercent > 90 ? "bg-orange-500" :
                        result.towCapacityUsagePercent > 80 ? "bg-yellow-500" : "bg-green-500"
                      }`}
                      style={{ width: `${Math.min(100, result.towCapacityUsagePercent)}%` }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {result.trailerWeightLbs.toLocaleString()} lbs of {vehicle!.max_tow_capacity_lbs.toLocaleString()} lb capacity
                    {result.isEstimated && " (estimated)"}
                  </p>
                  <p className="text-sm font-medium">
                    {result.marginLbs >= 0
                      ? `${result.marginLbs.toLocaleString()} lbs of margin remaining`
                      : `${Math.abs(result.marginLbs).toLocaleString()} lbs over your truck's capacity`
                    }
                  </p>
                </div>

                {/* Payload meter */}
                <div className="space-y-2 max-w-md mx-auto">
                  <div className="flex justify-between text-sm">
                    <span>Payload (Tongue Weight)</span>
                    <span className="font-bold">{result.payloadUsagePercent}%</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        result.payloadUsagePercent > 100 ? "bg-red-500" :
                        result.payloadUsagePercent > 80 ? "bg-yellow-500" : "bg-green-500"
                      }`}
                      style={{ width: `${Math.min(100, result.payloadUsagePercent)}%` }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {result.tongueWeightLbs.toLocaleString()} lbs tongue weight / {vehicle!.payload_capacity_lbs.toLocaleString()} lbs payload
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Educational content */}
      <div className="mt-12 space-y-6">
        <h2 className="text-xl font-bold">Understanding Tow Ratings</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-1">GVWR</h3>
              <p className="text-sm text-muted-foreground">
                Gross Vehicle Weight Rating — the maximum total weight of the trailer including cargo, water, and passengers.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-1">Tongue Weight</h3>
              <p className="text-sm text-muted-foreground">
                The downward force on your hitch. Typically 12% for travel trailers, 20% for fifth wheels. Must not exceed your payload capacity.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-1">Payload Capacity</h3>
              <p className="text-sm text-muted-foreground">
                How much weight your truck can carry in the cab and bed — including passengers, cargo, AND tongue weight.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
