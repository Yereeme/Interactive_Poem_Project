-- Admin setup (fixed version)

-- Create admin_users table to track who has admin access
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create app_settings table for configurable options
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default settings
INSERT INTO app_settings (key, value) VALUES
  ('auto_reset_minutes', '2'::jsonb),
  ('inactive_timeout_minutes', '3'::jsonb),
  ('show_cursors_by_default', 'true'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Enable RLS on new tables
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate
DROP POLICY IF EXISTS "Admins can view admin_users" ON admin_users;
DROP POLICY IF EXISTS "Anyone can read settings" ON app_settings;
DROP POLICY IF EXISTS "Admins can update settings" ON app_settings;

-- Admin users policies
CREATE POLICY "Admins can view admin_users" ON admin_users
  FOR SELECT USING (
    auth.uid() IN (SELECT user_id FROM admin_users)
  );

-- Settings policies - anyone can read, only admins can write
CREATE POLICY "Anyone can read settings" ON app_settings
  FOR SELECT USING (true);

CREATE POLICY "Admins can update settings" ON app_settings
  FOR UPDATE USING (
    auth.uid() IN (SELECT user_id FROM admin_users)
  );

-- Update poems table policies for admin management
DROP POLICY IF EXISTS "Admins can insert poems" ON poems;
DROP POLICY IF EXISTS "Admins can update poems" ON poems;
DROP POLICY IF EXISTS "Admins can delete poems" ON poems;
DROP POLICY IF EXISTS "Anyone can update poem fills" ON poems;

-- Admins can do full CRUD on poems
CREATE POLICY "Admins can insert poems" ON poems
  FOR INSERT WITH CHECK (
    auth.uid() IN (SELECT user_id FROM admin_users)
  );

CREATE POLICY "Admins can update poems" ON poems
  FOR UPDATE USING (true);

CREATE POLICY "Admins can delete poems" ON poems
  FOR DELETE USING (
    auth.uid() IN (SELECT user_id FROM admin_users)
  );

-- Add realtime for new tables (ignore if already exists)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE app_settings;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;
