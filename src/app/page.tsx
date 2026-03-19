import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Caravan, Search, Shield, MessageSquare } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center px-4 py-24 text-center">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="flex justify-center">
            <Caravan className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Find Your Perfect RV
          </h1>
          <p className="mx-auto max-w-xl text-lg text-muted-foreground">
            The first AI-powered RV marketplace. Our RV Outfitter AI helps you
            discover the right RV for your lifestyle — not just a listing, but a
            match.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" render={<Link href="/auth/signup" />}>
              Get Started
            </Button>
            <Button size="lg" variant="outline" render={<Link href="/" />}>
              Browse RVs
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t bg-muted/50 px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-12 text-center text-3xl font-bold">
            Why RV Marketplace?
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">AI-Powered Discovery</h3>
              <p className="text-sm text-muted-foreground">
                Our RV Outfitter AI learns your needs through conversation, not
                forms. Get personalized matches based on how you actually camp.
              </p>
            </div>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Search className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Deal Score</h3>
              <p className="text-sm text-muted-foreground">
                Every listing is scored so you know if you&apos;re getting a
                great deal, a fair price, or overpaying — just like CarGurus.
              </p>
            </div>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Trusted Dealers</h3>
              <p className="text-sm text-muted-foreground">
                Verified dealers with transparent pricing. No surprises, no
                pressure — just the right RV at the right price.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-2xl text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to find your RV?</h2>
          <p className="text-muted-foreground">
            Join thousands of RV enthusiasts who found their perfect match
            through our AI-powered marketplace.
          </p>
          <Button size="lg" render={<Link href="/auth/signup" />}>
            Create Your Free Account
          </Button>
        </div>
      </section>
    </div>
  );
}
