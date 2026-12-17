-- Optional Supabase PostgreSQL + Row Level Security (RLS) reference schema
-- for migrating Beheshti School Portal to Supabase if desired.

CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  school_name TEXT NOT NULL,
  school_subtitle TEXT NOT NULL,
  motto TEXT NOT NULL,
  logo_url TEXT DEFAULT '',
  hero_title TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  hero_image TEXT NOT NULL,
  intro_text TEXT NOT NULL,
  principal_name TEXT NOT NULL,
  principal_title TEXT NOT NULL,
  principal_message TEXT NOT NULL,
  history_text TEXT NOT NULL,
  vision_text TEXT NOT NULL,
  mission_text TEXT NOT NULL,
  values_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  office_hours TEXT NOT NULL,
  map_lat TEXT NOT NULL,
  map_lng TEXT NOT NULL,
  map_label TEXT NOT NULL,
  bg_music_url TEXT DEFAULT '',
  bg_music_title TEXT DEFAULT '',
  bg_music_enabled BOOLEAN DEFAULT true,
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'editor', 'academic_manager')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.news (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  featured_image TEXT DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('published', 'draft', 'scheduled')),
  is_announcement BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ DEFAULT now(),
  scheduled_for TIMESTAMPTZ,
  author_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.teachers (
  id BIGSERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  subject TEXT NOT NULL,
  grades TEXT NOT NULL,
  education_history TEXT NOT NULL,
  bio TEXT NOT NULL,
  photo_url TEXT DEFAULT '',
  is_leadership BOOLEAN DEFAULT false,
  leadership_role TEXT DEFAULT '',
  display_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.classes (
  id BIGSERIAL PRIMARY KEY,
  grade INTEGER NOT NULL CHECK (grade IN (7, 8, 9)),
  class_name TEXT NOT NULL,
  room_number TEXT DEFAULT '',
  homeroom_teacher TEXT DEFAULT '',
  student_capacity INTEGER DEFAULT 30,
  description TEXT NOT NULL,
  subjects_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  schedule_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  activities_json JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id BIGSERIAL PRIMARY KEY,
  sender_name TEXT NOT NULL,
  sender_phone TEXT DEFAULT '',
  sender_email TEXT DEFAULT '',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Public read policies (only published content)
CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Public read published news" ON public.news FOR SELECT USING (
  status = 'published' OR (status = 'scheduled' AND scheduled_for <= now())
);
CREATE POLICY "Public read teachers" ON public.teachers FOR SELECT USING (true);
CREATE POLICY "Public read classes" ON public.classes FOR SELECT USING (true);
CREATE POLICY "Public insert contact_messages" ON public.contact_messages FOR INSERT WITH CHECK (true);

-- Admin write policies
CREATE POLICY "Admin manage news" ON public.news FOR ALL USING (
  EXISTS (SELECT 1 FROM public.admin_profiles ap WHERE ap.user_id = auth.uid() AND ap.is_active = true)
);
CREATE POLICY "Admin read contact_messages" ON public.contact_messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.admin_profiles ap WHERE ap.user_id = auth.uid() AND ap.is_active = true)
);
