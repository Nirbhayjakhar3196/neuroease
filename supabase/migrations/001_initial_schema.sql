  -- NeuroEase Initial Database Schema
  -- Matches TRD Section 6.2 and @neuroease/contracts

  -- Enable UUID extension if not already enabled
  CREATE EXTENSION IF NOT EXISTS "pgcrypto";

  -- Shared trigger function to automatically update updated_at timestamps
  CREATE OR REPLACE FUNCTION public.handle_updated_at()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;

  -- 1. profiles (1:1 with Supabase auth.users)
  CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL DEFAULT 'Student',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TRIGGER set_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

  -- 2. accessibility_preferences (1:1 per user)
  CREATE TABLE IF NOT EXISTS public.accessibility_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    font_family TEXT NOT NULL DEFAULT 'OpenDyslexic',
    font_size INTEGER NOT NULL DEFAULT 16 CHECK (font_size BETWEEN 12 AND 32),
    letter_spacing NUMERIC(4, 2) NOT NULL DEFAULT 0.05 CHECK (letter_spacing BETWEEN 0 AND 0.50),
    word_spacing NUMERIC(4, 2) NOT NULL DEFAULT 0.16 CHECK (word_spacing BETWEEN 0 AND 1.00),
    line_height NUMERIC(3, 2) NOT NULL DEFAULT 1.60 CHECK (line_height BETWEEN 1.00 AND 3.00),
    text_alignment TEXT NOT NULL DEFAULT 'left' CHECK (text_alignment IN ('left', 'justify', 'center')),
    text_colour TEXT DEFAULT NULL,
    background_colour TEXT DEFAULT NULL,
    contrast_preset TEXT NOT NULL DEFAULT 'default' CHECK (contrast_preset IN ('default', 'cream', 'pastel_blue', 'dark_high_contrast', 'custom')),
    reading_width INTEGER DEFAULT NULL CHECK (reading_width IS NULL OR reading_width BETWEEN 40 AND 120),
    ruler_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    focus_mode_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TRIGGER set_accessibility_preferences_updated_at
    BEFORE UPDATE ON public.accessibility_preferences
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

  -- 3. user_settings (1:1 per user)
  CREATE TABLE IF NOT EXISTS public.user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TRIGGER set_user_settings_updated_at
    BEFORE UPDATE ON public.user_settings
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

  -- 4. courses
  CREATE TABLE IF NOT EXISTS public.courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_courses_user_id ON public.courses(user_id);

  CREATE TRIGGER set_courses_updated_at
    BEFORE UPDATE ON public.courses
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

  -- 5. actionmaps
  CREATE TABLE IF NOT EXISTS public.actionmaps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    original_text TEXT NOT NULL,
    source_url TEXT DEFAULT NULL,
    status TEXT NOT NULL DEFAULT 'in_review' CHECK (status IN ('draft', 'in_review', 'confirmed', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_actionmaps_user_id ON public.actionmaps(user_id);
  CREATE INDEX IF NOT EXISTS idx_actionmaps_course_id ON public.actionmaps(course_id);

  CREATE TRIGGER set_actionmaps_updated_at
    BEFORE UPDATE ON public.actionmaps
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

  -- 6. actionmap_requirements
  CREATE TABLE IF NOT EXISTS public.actionmap_requirements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actionmap_id UUID NOT NULL REFERENCES public.actionmaps(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    source_quote TEXT NOT NULL,
    requirement_type TEXT NOT NULL CHECK (requirement_type IN ('deliverable', 'deadline', 'quantity', 'condition', 'restriction', 'dependency', 'other')),
    deadline TEXT DEFAULT NULL,
    quantity NUMERIC DEFAULT NULL,
    unit TEXT DEFAULT NULL,
    condition TEXT DEFAULT NULL,
    ambiguity JSONB DEFAULT NULL,
    review_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (review_status IN ('pending_review', 'accepted', 'edited', 'rejected', 'flagged')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_actionmap_requirements_actionmap_id ON public.actionmap_requirements(actionmap_id);

  CREATE TRIGGER set_actionmap_requirements_updated_at
    BEFORE UPDATE ON public.actionmap_requirements
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

  -- 7. tasks
  CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
    actionmap_id UUID REFERENCES public.actionmaps(id) ON DELETE SET NULL,
    requirement_id UUID REFERENCES public.actionmap_requirements(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT NULL,
    due_date TIMESTAMPTZ DEFAULT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON public.tasks(user_id);
  CREATE INDEX IF NOT EXISTS idx_tasks_actionmap_id ON public.tasks(actionmap_id);

  CREATE TRIGGER set_tasks_updated_at
    BEFORE UPDATE ON public.tasks
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

  -- 8. library_items
  CREATE TABLE IF NOT EXISTS public.library_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_type TEXT NOT NULL CHECK (item_type IN ('vocabulary', 'explanation', 'simplified_text', 'academic_material')),
    title TEXT NOT NULL,
    original_content TEXT NOT NULL,
    processed_content TEXT DEFAULT NULL,
    source_url TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_library_items_user_id ON public.library_items(user_id);

