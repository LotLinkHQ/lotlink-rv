import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Caravan, Search, Shield, MessageSquare, Zap, BarChart3, Heart } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center px-4 py-32 text-center overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative mx-auto max-w-3xl space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 text-indigo-300 text-sm font-medium">
            <Zap className="h-3.5 w-3.5" />
            AI-Powered RV Marketplace
          </div>

          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Find Your
            <br />
            Perfect RV
          </h1>

          <p className="mx-auto max-w-xl text-lg text-slate-400 leading-relaxed">
            Our RV Outfitter AI helps you discover the right RV for your
            lifestyle — not just a listing, but a match. Powered by real dealer
            intelligence.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:shadow-[0_0_30px_rgba(79,70,229,0.6)] transition-all"
              render={<Link href="/auth/signup" />}
            >
              Get Started Free
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/10 text-slate-300 hover:bg-white/5 hover:text-white"
              render={<Link href="/listings" />}
            >
              Browse RVs
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-4 text-center text-3xl font-extrabold tracking-tight text-white">
            How It Works
          </h2>
          <p className="text-center text-slate-400 mb-16 max-w-lg mx-auto">
            Three steps to finding the RV that fits your life
          </p>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: MessageSquare,
                title: "Talk to the Outfitter",
                desc: "Our AI learns your needs through natural conversation — not forms. Tell it about your camping style, family, and budget.",
                step: "01",
              },
              {
                icon: Search,
                title: "Get Matched",
                desc: "The Outfitter analyzes 200K+ listings and scores each RV on how well it fits you. See your top matches with Deal Scores.",
                step: "02",
              },
              {
                icon: Shield,
                title: "Connect with Dealers",
                desc: "Pre-qualified leads mean dealers already know what you want. No pressure, no games — just the right RV at the right price.",
                step: "03",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="group relative rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm p-8 hover:border-indigo-500/20 hover:bg-white/[0.04] transition-all hover:scale-[1.02]"
              >
                <span className="absolute top-4 right-4 text-6xl font-extrabold text-white/[0.03] select-none">
                  {item.step}
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 mb-5">
                  <item.icon className="h-6 w-6 text-indigo-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section className="px-4 py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-16 text-center text-3xl font-extrabold tracking-tight text-white">
            Built for the Modern RV Buyer
          </h2>
          <div className="grid gap-4 md:grid-cols-3 auto-rows-[180px]">
            <div className="row-span-2 rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm p-6 flex flex-col justify-between hover:border-indigo-500/20 transition-all">
              <Heart className="h-8 w-8 text-indigo-400" />
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Swipe Discovery</h3>
                <p className="text-sm text-slate-400">Tinder-style swiping builds your taste profile. The more you swipe, the smarter your matches get.</p>
              </div>
            </div>
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm p-6 flex flex-col justify-between hover:border-indigo-500/20 transition-all">
              <BarChart3 className="h-8 w-8 text-indigo-400" />
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Deal Score</h3>
                <p className="text-sm text-slate-400">Know instantly if you&apos;re getting a fair price.</p>
              </div>
            </div>
            <div className="row-span-2 rounded-2xl border border-white/5 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-sm p-6 flex flex-col justify-between hover:border-indigo-500/30 transition-all">
              <Caravan className="h-8 w-8 text-indigo-400" />
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Tow Match</h3>
                <p className="text-sm text-slate-400">Enter your truck once. See instant tow compatibility on every listing. Visual payload meters show your exact margin.</p>
              </div>
            </div>
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm p-6 flex flex-col justify-between hover:border-indigo-500/20 transition-all">
              <Search className="h-8 w-8 text-indigo-400" />
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Campground Finder</h3>
                <p className="text-sm text-slate-400">Will your RV fit? Check 5,000+ campgrounds instantly.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-24">
        <div className="mx-auto max-w-2xl text-center space-y-8">
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            Ready to find your RV?
          </h2>
          <p className="text-slate-400 text-lg">
            Join the marketplace that puts you first — AI-powered matching,
            transparent pricing, and dealers who already know what you want.
          </p>
          <Button
            size="lg"
            className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:shadow-[0_0_30px_rgba(79,70,229,0.6)] transition-all"
            render={<Link href="/auth/signup" />}
          >
            Create Your Free Account
          </Button>
        </div>
      </section>
    </div>
  );
}
