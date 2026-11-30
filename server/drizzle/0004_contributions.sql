CREATE TABLE IF NOT EXISTS public.contributions (
  id BIGSERIAL PRIMARY KEY,
  contributor_name TEXT NOT NULL DEFAULT 'Anonymous Supporter',
  contributor_contact TEXT,
  org_or_course TEXT NOT NULL DEFAULT 'Campus Supporter',
  contribution_type TEXT NOT NULL DEFAULT 'supplies', -- 'supplies' | 'food' | 'water' | 'pledge'
  item_type TEXT NOT NULL DEFAULT 'Dry Cat Kibble',
  brand_name TEXT NOT NULL DEFAULT 'Campus Station Supply',
  quantity_label TEXT NOT NULL DEFAULT '',
  quantity_kg NUMERIC(8,2),
  drop_off_date DATE NOT NULL DEFAULT CURRENT_DATE,
  drop_off_window TEXT NOT NULL DEFAULT 'Campus Drop-Off',
  station_id TEXT REFERENCES stations(id) ON DELETE SET NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'received' | 'verified' | 'restocked'
  published BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ,
  verified_by TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.contributions
  ADD COLUMN IF NOT EXISTS contributor_name TEXT NOT NULL DEFAULT 'Anonymous Supporter',
  ADD COLUMN IF NOT EXISTS contributor_contact TEXT,
  ADD COLUMN IF NOT EXISTS org_or_course TEXT NOT NULL DEFAULT 'Campus Supporter',
  ADD COLUMN IF NOT EXISTS contribution_type TEXT NOT NULL DEFAULT 'supplies',
  ADD COLUMN IF NOT EXISTS item_type TEXT NOT NULL DEFAULT 'Dry Cat Kibble',
  ADD COLUMN IF NOT EXISTS brand_name TEXT NOT NULL DEFAULT 'Campus Station Supply',
  ADD COLUMN IF NOT EXISTS quantity_label TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS quantity_kg NUMERIC(8,2),
  ADD COLUMN IF NOT EXISTS drop_off_date DATE NOT NULL DEFAULT CURRENT_DATE,
  ADD COLUMN IF NOT EXISTS drop_off_window TEXT NOT NULL DEFAULT 'Campus Drop-Off',
  ADD COLUMN IF NOT EXISTS station_id TEXT REFERENCES stations(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS published BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS verified_by TEXT,
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_contributions_published_created
  ON public.contributions (published, created_at DESC);