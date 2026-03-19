import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Admin Dashboard",
};

export default function AdminDashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <Badge variant="secondary">Admin</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Admin tools are on the way</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            KPI dashboard, user management, revenue tracking, and system alerts
            will be available in Phase 6.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
