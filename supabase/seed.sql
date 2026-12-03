-- Optional Demo Seed Script
-- Run AFTER creating a test user via Supabase Auth (or Dashboard) and replacing :DEMO_USER_ID
-- Example usage in Supabase SQL Editor:
-- Replace '00000000-0000-0000-0000-000000000000' with your test user's UUID from auth.users

/*
DO $$
DECLARE
  v_user_id UUID := '00000000-0000-0000-0000-000000000000';
  v_course_id UUID;
  v_actionmap_id UUID;
  v_req1_id UUID;
  v_req2_id UUID;
BEGIN
  INSERT INTO public.courses (user_id, title, description)
  VALUES (v_user_id, 'ENV-204: Renewable Energy Systems', 'Core environmental engineering module')
  RETURNING id INTO v_course_id;

  INSERT INTO public.actionmaps (user_id, course_id, title, original_text, source_url, status)
  VALUES (
    v_user_id,
    v_course_id,
    'Renewable Energy Comparison Report',
    'Prepare a report of 2,000 words comparing two renewable energy technologies. Include at least five academic references, explain their environmental impact, and submit the report by 15 December.',
    'https://lms.example.edu/assignments/renewable-energy',
    'in_review'
  )
  RETURNING id INTO v_actionmap_id;

  INSERT INTO public.actionmap_requirements (actionmap_id, description, source_quote, requirement_type, quantity, unit, review_status)
  VALUES (
    v_actionmap_id,
    'Prepare a report of 2,000 words comparing two renewable energy technologies',
    'Prepare a report of 2,000 words comparing two renewable energy technologies.',
    'quantity',
    2000,
    'words',
    'accepted'
  )
  RETURNING id INTO v_req1_id;

  INSERT INTO public.actionmap_requirements (actionmap_id, description, source_quote, requirement_type, quantity, unit, review_status)
  VALUES (
    v_actionmap_id,
    'Include at least five academic references',
    'Include at least five academic references',
    'quantity',
    5,
    'references',
    'pending_review'
  )
  RETURNING id INTO v_req2_id;

  INSERT INTO public.tasks (user_id, course_id, actionmap_id, requirement_id, title, status)
  VALUES (
    v_user_id,
    v_course_id,
    v_actionmap_id,
    v_req1_id,
    'Draft 2,000-word report comparing two renewable energy technologies',
    'pending'
  );
END $$;
*/
