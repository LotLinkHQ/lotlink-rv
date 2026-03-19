-- Conversations table
CREATE TABLE public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
  title TEXT,
  guest_session_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_conversations_user_id ON public.conversations(user_id);
CREATE INDEX idx_conversations_guest_session_id ON public.conversations(guest_session_id);

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own conversations"
  ON public.conversations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own conversations"
  ON public.conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own conversations"
  ON public.conversations FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Guests can select own conversations"
  ON public.conversations FOR SELECT
  USING (guest_session_id IS NOT NULL AND user_id IS NULL);

CREATE POLICY "Guests can insert conversations"
  ON public.conversations FOR INSERT
  WITH CHECK (user_id IS NULL AND guest_session_id IS NOT NULL);

CREATE TRIGGER on_conversations_updated
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Conversation messages table
CREATE TABLE public.conversation_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_messages_conversation_id ON public.conversation_messages(conversation_id);
CREATE INDEX idx_messages_conversation_created ON public.conversation_messages(conversation_id, created_at);

ALTER TABLE public.conversation_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own conversation messages"
  ON public.conversation_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id AND c.user_id = auth.uid()
    )
    AND role != 'system'
  );

CREATE POLICY "Users can insert own conversation messages"
  ON public.conversation_messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id AND c.user_id = auth.uid()
    )
  );

-- Buyer profiles table
CREATE TABLE public.buyer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_id UUID NOT NULL UNIQUE REFERENCES public.conversations(id) ON DELETE CASCADE,
  rv_type TEXT,
  condition_preference TEXT CHECK (condition_preference IN ('new', 'used', 'either')),
  usage_pattern TEXT,
  activities TEXT[],
  travel_party_adults INTEGER,
  travel_party_children INTEGER,
  children_ages TEXT,
  has_pets BOOLEAN,
  pet_details TEXT,
  has_trade_in BOOLEAN,
  trade_in_details TEXT,
  tow_vehicle TEXT,
  tow_capacity_lbs INTEGER,
  wants_motorized BOOLEAN,
  max_length_ft INTEGER,
  max_weight_lbs INTEGER,
  size_notes TEXT,
  budget_min INTEGER,
  budget_max INTEGER,
  payment_preference TEXT CHECK (payment_preference IN ('cash', 'finance', 'either')),
  monthly_payment_max INTEGER,
  must_haves TEXT[],
  nice_to_haves TEXT[],
  deal_breakers TEXT[],
  additional_notes TEXT,
  completeness_score REAL NOT NULL DEFAULT 0.0,
  questions_covered TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_buyer_profiles_user_id ON public.buyer_profiles(user_id);

ALTER TABLE public.buyer_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own buyer profiles"
  ON public.buyer_profiles FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own buyer profiles"
  ON public.buyer_profiles FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own buyer profiles"
  ON public.buyer_profiles FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE TRIGGER on_buyer_profiles_updated
  BEFORE UPDATE ON public.buyer_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Matches table
CREATE TABLE public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_profile_id UUID NOT NULL REFERENCES public.buyer_profiles(id) ON DELETE CASCADE,
  listing_id UUID,
  match_score INTEGER NOT NULL CHECK (match_score >= 0 AND match_score <= 100),
  match_reasons TEXT[],
  listing_snapshot JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own matches"
  ON public.matches FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.buyer_profiles bp
      WHERE bp.id = buyer_profile_id AND bp.user_id = auth.uid()
    )
  );

-- Conversation ratings table
CREATE TABLE public.conversation_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL UNIQUE REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  feedback TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.conversation_ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own ratings"
  ON public.conversation_ratings FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can select own ratings"
  ON public.conversation_ratings FOR SELECT
  USING (user_id = auth.uid());
