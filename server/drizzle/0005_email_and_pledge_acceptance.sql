ALTER TABLE public.student_reports
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS resolved_emailed_at TIMESTAMPTZ;

ALTER TABLE public.contributions
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS accepted_emailed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS resolved_emailed_at TIMESTAMPTZ;
