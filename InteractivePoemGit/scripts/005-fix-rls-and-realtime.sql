-- Enable realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE poems;
ALTER PUBLICATION supabase_realtime ADD TABLE poem_locks;
ALTER PUBLICATION supabase_realtime ADD TABLE presence;

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can read poems" ON poems;
DROP POLICY IF EXISTS "Anyone can update poems" ON poems;
DROP POLICY IF EXISTS "Anyone can read locks" ON poem_locks;
DROP POLICY IF EXISTS "Anyone can create locks" ON poem_locks;
DROP POLICY IF EXISTS "Anyone can delete locks" ON poem_locks;
DROP POLICY IF EXISTS "Anyone can read presence" ON presence;
DROP POLICY IF EXISTS "Anyone can manage presence" ON presence;

-- RLS policies for poems (public read/write since anonymous users)
CREATE POLICY "Anyone can read poems" ON poems FOR SELECT USING (true);
CREATE POLICY "Anyone can update poems" ON poems FOR UPDATE USING (true);

-- RLS policies for poem_locks
CREATE POLICY "Anyone can read locks" ON poem_locks FOR SELECT USING (true);
CREATE POLICY "Anyone can create locks" ON poem_locks FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can delete locks" ON poem_locks FOR DELETE USING (true);

-- RLS policies for presence
CREATE POLICY "Anyone can read presence" ON presence FOR SELECT USING (true);
CREATE POLICY "Anyone can insert presence" ON presence FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update presence" ON presence FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete presence" ON presence FOR DELETE USING (true);
