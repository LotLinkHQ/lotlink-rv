-- ========== PHASE 4a: Swipe Discovery ==========

-- Swipes table
CREATE TABLE public.swipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('yes', 'no', 'maybe')),
  session_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(session_id, listing_id)
);

COMMENT ON TABLE public.swipes IS 'Records every swipe action in the RV Swipe Discovery feature.';

CREATE INDEX idx_swipes_user_id ON public.swipes(user_id);
CREATE INDEX idx_swipes_session_id ON public.swipes(session_id);
CREATE INDEX idx_swipes_user_direction ON public.swipes(user_id, direction);
CREATE INDEX idx_swipes_listing_id ON public.swipes(listing_id);

ALTER TABLE public.swipes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert swipes" ON public.swipes FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can select own swipes" ON public.swipes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Anyone can select by session" ON public.swipes FOR SELECT USING (true);

-- Taste profiles table
CREATE TABLE public.taste_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id UUID UNIQUE,
  profile_data JSONB NOT NULL DEFAULT '{}',
  swipe_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (user_id IS NOT NULL OR session_id IS NOT NULL)
);

ALTER TABLE public.taste_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can select own taste profiles" ON public.taste_profiles FOR SELECT USING (auth.uid() = user_id OR true);
CREATE POLICY "Anyone can upsert taste profiles" ON public.taste_profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update taste profiles" ON public.taste_profiles FOR UPDATE USING (true);

CREATE TRIGGER on_taste_profiles_updated BEFORE UPDATE ON public.taste_profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ========== PHASE 4b: Tow Match ==========

-- Tow vehicle specs reference table
CREATE TABLE public.tow_vehicle_specs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year INTEGER NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  trim TEXT NOT NULL,
  max_tow_capacity_lbs INTEGER NOT NULL,
  payload_capacity_lbs INTEGER NOT NULL,
  gvwr_lbs INTEGER NOT NULL,
  curb_weight_lbs INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(year, make, model, trim)
);

CREATE INDEX idx_tow_specs_make ON public.tow_vehicle_specs(make);
CREATE INDEX idx_tow_specs_make_model ON public.tow_vehicle_specs(make, model);
CREATE INDEX idx_tow_specs_year_make ON public.tow_vehicle_specs(year, make);

ALTER TABLE public.tow_vehicle_specs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read tow specs" ON public.tow_vehicle_specs FOR SELECT USING (true);

-- User saved vehicles
CREATE TABLE public.user_vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  trim TEXT NOT NULL,
  max_tow_capacity_lbs INTEGER NOT NULL,
  payload_capacity_lbs INTEGER NOT NULL,
  gvwr_lbs INTEGER NOT NULL,
  curb_weight_lbs INTEGER,
  source TEXT NOT NULL CHECK (source IN ('database', 'manual')),
  is_primary BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_user_vehicles_user_id ON public.user_vehicles(user_id);

ALTER TABLE public.user_vehicles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own vehicles" ON public.user_vehicles FOR ALL USING (user_id = auth.uid());

-- ========== PHASE 4c: Campground Fit Finder ==========

CREATE TABLE public.campgrounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('state_park', 'national_park', 'national_forest', 'private', 'county', 'corps_of_engineers')),
  location geography(Point, 4326) NOT NULL,
  address TEXT,
  city TEXT,
  state TEXT NOT NULL,
  max_rv_length_ft INTEGER,
  has_pull_through BOOLEAN NOT NULL DEFAULT false,
  num_sites INTEGER,
  num_rv_sites INTEGER,
  amenities JSONB NOT NULL DEFAULT '[]',
  reservation_url TEXT,
  source TEXT NOT NULL,
  source_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(source, source_id)
);

COMMENT ON TABLE public.campgrounds IS 'Stores campground data with PostGIS location and max RV length for the Campground Fit Finder.';

CREATE INDEX idx_campgrounds_location ON public.campgrounds USING GIST(location);
CREATE INDEX idx_campgrounds_state ON public.campgrounds(state);
CREATE INDEX idx_campgrounds_max_rv_length ON public.campgrounds(max_rv_length_ft);
CREATE INDEX idx_campgrounds_type ON public.campgrounds(type);
CREATE INDEX idx_campgrounds_state_length ON public.campgrounds(state, max_rv_length_ft);

ALTER TABLE public.campgrounds ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read campgrounds" ON public.campgrounds FOR SELECT USING (true);

CREATE TRIGGER on_campgrounds_updated BEFORE UPDATE ON public.campgrounds FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
