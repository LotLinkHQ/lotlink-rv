import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Dealer Dashboard",
};

export default function DealerDashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-3xl font-bold">Dealer Dashboard</h1>
        <Badge>Coming Soon</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Dealer tools are on the way</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Inventory management, lead inbox, analytics, and subscription billing
            will be available in Phase 5.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
