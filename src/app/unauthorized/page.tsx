import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Unauthorized",
};

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-4 py-12 text-center">
      <ShieldAlert className="h-16 w-16 text-destructive mb-6" />
      <h1 className="text-3xl font-bold mb-2">Access Denied</h1>
      <p className="text-muted-foreground mb-6 max-w-md">
        You don&apos;t have permission to access this page. If you believe this
        is an error, please contact support.
      </p>
      <Button render={<Link href="/" />}>Go Home</Button>
    </div>
  );
}
