
-- Create player registrations table (public form submissions)
CREATE TABLE public.player_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  age INTEGER,
  role TEXT NOT NULL,
  country TEXT,
  location TEXT,
  previous_team TEXT,
  category TEXT NOT NULL DEFAULT 'Gold',
  base_price INTEGER NOT NULL DEFAULT 100,
  image_url TEXT,
  payment_screenshot_url TEXT,
  video_link TEXT,
  stats JSONB DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create team registrations table (public form submissions)
CREATE TABLE public.team_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  logo TEXT NOT NULL DEFAULT '⚽',
  icon_player TEXT,
  manager_name TEXT NOT NULL,
  manager_contact TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '210 90% 55%',
  purse INTEGER NOT NULL DEFAULT 1000,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.player_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_registrations ENABLE ROW LEVEL SECURITY;

-- Public insert policies (anyone can register)
CREATE POLICY "Anyone can register as player" ON public.player_registrations
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Anyone can register a team" ON public.team_registrations
  FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Only authenticated users (admins) can view registrations
CREATE POLICY "Authenticated users can view player registrations" ON public.player_registrations
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can view team registrations" ON public.team_registrations
  FOR SELECT TO authenticated USING (true);

-- Only authenticated users can update status
CREATE POLICY "Authenticated users can update player registrations" ON public.player_registrations
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can update team registrations" ON public.team_registrations
  FOR UPDATE TO authenticated USING (true);

-- Storage bucket for player images and payment screenshots
INSERT INTO storage.buckets (id, name, public) VALUES ('registrations', 'registrations', true);

CREATE POLICY "Anyone can upload registration files" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'registrations');

CREATE POLICY "Registration files are publicly accessible" ON storage.objects
  FOR SELECT USING (bucket_id = 'registrations');
