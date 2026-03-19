-- Dealers table
CREATE TABLE public.dealers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  phone TEXT,
  email TEXT NOT NULL,
  website TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip TEXT,
  location GEOGRAPHY(Point, 4326),
  logo_url TEXT,
  description TEXT,
  slug TEXT NOT NULL UNIQUE,
  subscription_tier TEXT NOT NULL DEFAULT 'none' CHECK (subscription_tier IN ('none', 'basic', 'professional', 'enterprise')),
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  subscription_status TEXT NOT NULL DEFAULT 'none' CHECK (subscription_status IN ('none', 'active', 'past_due', 'canceled', 'trialing')),
  avg_response_time_hours NUMERIC(6,2),
  total_leads INTEGER NOT NULL DEFAULT 0,
  total_conversions INTEGER NOT NULL DEFAULT 0,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_dealers_subscription_tier ON public.dealers(subscription_tier);
CREATE INDEX idx_dealers_subscription_status ON public.dealers(subscription_status);
CREATE INDEX idx_dealers_location ON public.dealers USING GIST(location);

ALTER TABLE public.dealers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active dealers" ON public.dealers FOR SELECT USING (subscription_status = 'active');
CREATE POLICY "Users can select own dealer" ON public.dealers FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update own dealer" ON public.dealers FOR UPDATE USING (user_id = auth.uid());

CREATE TRIGGER on_dealers_updated BEFORE UPDATE ON public.dealers FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Add FK from listings to dealers
ALTER TABLE public.listings ADD CONSTRAINT fk_listings_dealer FOREIGN KEY (dealer_id) REFERENCES public.dealers(id) ON DELETE SET NULL;

-- Leads table
CREATE TABLE public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dealer_id UUID NOT NULL REFERENCES public.dealers(id) ON DELETE CASCADE,
  buyer_profile_id UUID NOT NULL REFERENCES public.buyer_profiles(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'viewed', 'contacted', 'converted', 'lost')),
  buyer_summary JSONB NOT NULL,
  outfitter_match_score INTEGER CHECK (outfitter_match_score >= 0 AND outfitter_match_score <= 100),
  dealer_notes TEXT,
  response_time_hours NUMERIC(8,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_leads_dealer_id ON public.leads(dealer_id);
CREATE INDEX idx_leads_dealer_status ON public.leads(dealer_id, status);
CREATE INDEX idx_leads_dealer_created ON public.leads(dealer_id, created_at DESC);
CREATE INDEX idx_leads_buyer_profile ON public.leads(buyer_profile_id);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Dealers can select own leads" ON public.leads FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.dealers d WHERE d.id = dealer_id AND d.user_id = auth.uid()));

CREATE POLICY "Dealers can update own leads" ON public.leads FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.dealers d WHERE d.id = dealer_id AND d.user_id = auth.uid()));

CREATE TRIGGER on_leads_updated BEFORE UPDATE ON public.leads FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
