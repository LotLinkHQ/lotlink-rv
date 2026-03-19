import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PostHogProvider } from "@/components/providers/posthog-provider";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "RV Marketplace — Buy & Sell RVs",
    template: "%s | RV Marketplace",
  },
  description:
    "The first AI-powered RV marketplace. Discover your perfect RV with our Outfitter AI, Deal Score pricing, and trusted dealer network.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://rvmarketplace.com"
  ),
  openGraph: {
    type: "website",
    siteName: "RV Marketplace",
    images: [{ url: "/og-default.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PostHogProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster />
        </PostHogProvider>
      </body>
    </html>
  );
}
