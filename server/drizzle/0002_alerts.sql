CREATE TABLE IF NOT EXISTS alerts (
  id serial PRIMARY KEY,
  station_id text REFERENCES stations(id),
  type text NOT NULL,
  message text NOT NULL,
  resolved boolean NOT NULL DEFAULT false,
  resolved_at timestamptz,
  resolved_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS alerts_station_status_idx
  ON alerts(station_id, resolved, created_at);
