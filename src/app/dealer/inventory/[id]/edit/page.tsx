import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Edit Listing" };

export default function EditListingPage() {
  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Edit Listing</h1>
      <Card>
        <CardContent className="py-8 text-center space-y-3">
          <Badge variant="secondary">Coming Soon</Badge>
          <p className="text-muted-foreground">The listing edit form will mirror the create form with pre-populated data.</p>
        </CardContent>
      </Card>
    </div>
  );
}
