ALTER TABLE feeding_events ADD COLUMN IF NOT EXISTS grams integer;
ALTER TABLE feeding_events ADD COLUMN IF NOT EXISTS requested_by text;

CREATE TABLE IF NOT EXISTS device_commands (
  id text PRIMARY KEY,
  station_id text NOT NULL REFERENCES stations(id),
  type text NOT NULL,
  grams integer NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  requested_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  executed_at timestamptz,
  error text
);
CREATE INDEX IF NOT EXISTS device_commands_pending_idx ON device_commands(station_id, status, expires_at);

CREATE TABLE IF NOT EXISTS admin_audit_log (
  id serial PRIMARY KEY,
  admin_email text NOT NULL,
  action text NOT NULL,
  station_id text REFERENCES stations(id),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_by text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
