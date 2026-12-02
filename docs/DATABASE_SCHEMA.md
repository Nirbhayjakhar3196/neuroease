# NeuroEase Database Schema & Supabase Setup

All SQL migrations live in [`supabase/migrations/`](../supabase/migrations/).

## How to Set Up Supabase (2 Minutes)

1. Create a new project in [Supabase](https://supabase.com).
2. Open **SQL Editor** in the left sidebar.
3. Run [`001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql) first (creates all 8 tables, constraints, indexes, and `updated_at` triggers).
4. Run [`002_rls_and_auth_trigger.sql`](../supabase/migrations/002_rls_and_auth_trigger.sql) second (enables Row Level Security on all tables and adds the `on_auth_user_created` trigger).
5. Copy these values from **Project Settings → API** into `apps/backend/.env`:
   * `SUPABASE_URL`
   * `SUPABASE_ANON_KEY`
   * `SUPABASE_SERVICE_ROLE_KEY` (backend-only, never expose to extension or dashboard!)

## Tables Overview

| Table | Purpose | Ownership |
| :--- | :--- | :--- |
| `profiles` | Student display name & metadata | `id = auth.uid()` |
| `accessibility_preferences` | Font, spacing, colours, ruler, focus mode | `user_id = auth.uid()` |
| `user_settings` | App theme & non-reading settings | `user_id = auth.uid()` |
| `courses` | Student subjects/courses | `user_id = auth.uid()` |
| `actionmaps` | Original assignment instructions & status | `user_id = auth.uid()` |
| `actionmap_requirements` | Extracted requirements, `source_quote`, `ambiguity` | Via parent `actionmaps.user_id` |
| `tasks` | Editable student tasks linked to requirements | `user_id = auth.uid()` |
| `library_items` | Saved vocabulary, explanations, simplified text | `user_id = auth.uid()` |
