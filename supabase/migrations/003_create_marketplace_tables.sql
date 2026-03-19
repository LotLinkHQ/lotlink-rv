-- Listings table
CREATE TABLE public.listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vin TEXT,
  year INTEGER NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  trim TEXT,
  rv_type TEXT NOT NULL CHECK (rv_type IN ('travel_trailer', 'fifth_wheel', 'class_a', 'class_b', 'class_c', 'pop_up', 'toy_hauler', 'truck_camper')),
  condition TEXT NOT NULL DEFAULT 'used' CHECK (condition IN ('new', 'used')),
  price INTEGER NOT NULL,
  msrp INTEGER,
  length_ft NUMERIC(4,1),
  dry_weight_lbs INTEGER,
  gvwr_lbs INTEGER,
  hitch_weight_lbs INTEGER,
  slides INTEGER DEFAULT 0,
  sleeps INTEGER,
  description TEXT,
  features JSONB DEFAULT '{}'::jsonb,
  location GEOGRAPHY(Point, 4326),
  city TEXT,
  state TEXT,
  zip TEXT,
  dealer_id UUID,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'sold', 'pending', 'draft')),
  photos TEXT[] DEFAULT '{}',
  slug TEXT NOT NULL UNIQUE,
  deal_score TEXT CHECK (deal_score IN ('great', 'good', 'fair', 'overpriced')),
  deal_score_data JSONB,
  search_vector tsvector GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(make, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(model, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(trim, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'C')
  ) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.listings IS 'Core RV listings table. Every RV for sale in the marketplace lives here.';

-- Indexes
CREATE INDEX idx_listings_status ON public.listings(status);
CREATE INDEX idx_listings_rv_type ON public.listings(rv_type);
CREATE INDEX idx_listings_make ON public.listings(make);
CREATE INDEX idx_listings_price ON public.listings(price);
CREATE INDEX idx_listings_year ON public.listings(year);
CREATE INDEX idx_listings_location ON public.listings USING GIST(location);
CREATE UNIQUE INDEX idx_listings_vin ON public.listings(vin) WHERE vin IS NOT NULL;
CREATE INDEX idx_listings_features ON public.listings USING GIN(features);
CREATE INDEX idx_listings_search_vector ON public.listings USING GIN(search_vector);
CREATE INDEX idx_listings_status_type_price ON public.listings(status, rv_type, price);

ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active listings"
  ON public.listings FOR SELECT
  USING (status = 'active');

CREATE TRIGGER on_listings_updated
  BEFORE UPDATE ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Favorites table
CREATE TABLE public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  price_at_save INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, listing_id)
);

CREATE INDEX idx_favorites_user_id ON public.favorites(user_id);
CREATE INDEX idx_favorites_listing_id ON public.favorites(listing_id);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own favorites"
  ON public.favorites FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert own favorites"
  ON public.favorites FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own favorites"
  ON public.favorites FOR DELETE USING (user_id = auth.uid());

-- Price alerts table
CREATE TABLE public.price_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  last_known_price INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, listing_id)
);

CREATE INDEX idx_price_alerts_listing ON public.price_alerts(listing_id);
CREATE INDEX idx_price_alerts_active_listing ON public.price_alerts(is_active, listing_id);

ALTER TABLE public.price_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own alerts"
  ON public.price_alerts FOR ALL USING (user_id = auth.uid());

CREATE TRIGGER on_price_alerts_updated
  BEFORE UPDATE ON public.price_alerts
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
