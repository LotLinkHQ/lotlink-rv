import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <Card>
        <CardHeader>
          <CardTitle>Welcome back!</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Signed in as <span className="font-medium">{user?.email}</span>
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Your profile and favorites will appear here as we build out the platform.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
