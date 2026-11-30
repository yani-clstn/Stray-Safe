CREATE TABLE IF NOT EXISTS student_reports (
  id BIGSERIAL PRIMARY KEY,
  ticket_code TEXT NOT NULL UNIQUE,
  station_id TEXT REFERENCES stations(id) ON DELETE SET NULL,
  reporter_name TEXT NOT NULL DEFAULT 'Anonymous Supporter',
  contact_info TEXT,
  category TEXT NOT NULL,
  area_detail TEXT NOT NULL DEFAULT 'Campus Station',
  severity TEXT NOT NULL DEFAULT 'warning', -- 'critical' | 'warning' | 'info'
  status TEXT NOT NULL DEFAULT 'open',     -- 'open' | 'acknowledged' | 'resolved'
  description TEXT NOT NULL,
  archived BOOLEAN NOT NULL DEFAULT false,
  archived_at TIMESTAMPTZ,
  archived_by TEXT,
  resolved_at TIMESTAMPTZ,
  resolved_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_student_reports_feed
  ON student_reports (archived, status, severity, created_at DESC);