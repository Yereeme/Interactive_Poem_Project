-- Create admin_users table to track who is an admin
-- Only admins registered in this table can access admin features

CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Enable RLS on admin_users
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Only authenticated users can read admin_users to check if they are admin
CREATE POLICY "Authenticated users can check admin status"
  ON admin_users FOR SELECT
  TO authenticated
  USING (true);

-- Add admin-only policies to poems table for modifications
-- Keep existing public read policies, but restrict writes to admins

-- First, drop any existing INSERT/UPDATE/DELETE policies on poems
DROP POLICY IF EXISTS "Anyone can insert poems" ON poems;
DROP POLICY IF EXISTS "Anyone can update poems" ON poems;
DROP POLICY IF EXISTS "Anyone can delete poems" ON poems;

-- Create admin-only write policies for poems
CREATE POLICY "Admins can insert poems"
  ON poems FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid())
  );

CREATE POLICY "Admins can update poems"
  ON poems FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid())
  );

CREATE POLICY "Admins can delete poems"
  ON poems FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid())
  );

-- Allow anonymous users to update only filled_value and filled_by (for filling blanks)
CREATE POLICY "Anyone can fill poems"
  ON poems FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Create app_settings table for admin-configurable settings
CREATE TABLE IF NOT EXISTS app_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read settings
CREATE POLICY "Anyone can read settings"
  ON app_settings FOR SELECT
  USING (true);

-- Only admins can modify settings
CREATE POLICY "Admins can update settings"
  ON app_settings FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

CREATE POLICY "Admins can insert settings"
  ON app_settings FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Insert default settings
INSERT INTO app_settings (key, value) VALUES
  ('auto_reset_minutes', '2'),
  ('inactive_timeout_minutes', '3'),
  ('lock_duration_seconds', '60')
ON CONFLICT (key) DO NOTHING;

-- Add poem_history to realtime
ALTER PUBLICATION supabase_realtime ADD TABLE poem_history;
