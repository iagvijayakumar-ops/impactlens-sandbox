-- ============================================================
-- ImpactLens Supabase Schema (FIXED VERSION)
-- ============================================================

-- Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- ── REQUESTS TABLE ──────────────────────────────────────────
ALTER TABLE requests 
  ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'other' CHECK (category IN ('food','medical','shelter','rescue','other')),
  ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'English',
  ADD COLUMN IF NOT EXISTS sender_phone TEXT,
  ADD COLUMN IF NOT EXISTS assigned_volunteer_id UUID REFERENCES volunteers(id),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Ensure status constraint
ALTER TABLE requests 
  DROP CONSTRAINT IF EXISTS requests_status_check,
  ADD CONSTRAINT requests_status_check 
    CHECK (status IN ('pending','accepted','assigned','completed','escalated'));

-- ── DISPATCH LOG TABLE ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS dispatch_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID REFERENCES requests(id) ON DELETE CASCADE,
  volunteer_id UUID,
  volunteer_phone TEXT,
  distance_km FLOAT,
  eta_min INT,
  queue_position INT,
  message_sid TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined')),
  is_sos BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── AUDIT LOG TABLE ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID REFERENCES requests(id) ON DELETE CASCADE,
  event TEXT NOT NULL,
  details TEXT,
  gemini_output TEXT,
  raw_payload TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── REALTIME ────────────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE requests;
ALTER PUBLICATION supabase_realtime ADD TABLE dispatch_log;

-- ── RLS ─────────────────────────────────────────────────────
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispatch_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- 🔥 FIXED POLICY SECTION (NO IF NOT EXISTS)

-- Drop if exists
DROP POLICY IF EXISTS "Allow anon read on requests" ON requests;
DROP POLICY IF EXISTS "Allow service_role all on requests" ON requests;

-- Recreate policies
CREATE POLICY "Allow anon read on requests"
  ON requests
  FOR SELECT
  TO anon
  USING (TRUE);

CREATE POLICY "Allow service_role all on requests"
  ON requests
  FOR ALL
  TO service_role
  USING (TRUE);

-- ── UPDATED_AT TRIGGER ───────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN 
  NEW.updated_at = NOW(); 
  RETURN NEW; 
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at ON requests;

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON requests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();