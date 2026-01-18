-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public read poems" ON poems;
DROP POLICY IF EXISTS "Allow public update poems" ON poems;
DROP POLICY IF EXISTS "Allow public read locks" ON poem_locks;
DROP POLICY IF EXISTS "Allow public insert locks" ON poem_locks;
DROP POLICY IF EXISTS "Allow public update locks" ON poem_locks;
DROP POLICY IF EXISTS "Allow public delete locks" ON poem_locks;
DROP POLICY IF EXISTS "Allow public read presence" ON presence;
DROP POLICY IF EXISTS "Allow public insert presence" ON presence;
DROP POLICY IF EXISTS "Allow public update presence" ON presence;
DROP POLICY IF EXISTS "Allow public delete presence" ON presence;

-- Enable RLS on all tables
ALTER TABLE poems ENABLE ROW LEVEL SECURITY;
ALTER TABLE poem_locks ENABLE ROW LEVEL SECURITY;
ALTER TABLE presence ENABLE ROW LEVEL SECURITY;

-- Poems: anyone can read, anyone can update (to fill in the blank)
CREATE POLICY "Allow public read poems" ON poems FOR SELECT USING (true);
CREATE POLICY "Allow public update poems" ON poems FOR UPDATE USING (true);

-- Poem locks: full public access for locking mechanism
CREATE POLICY "Allow public read locks" ON poem_locks FOR SELECT USING (true);
CREATE POLICY "Allow public insert locks" ON poem_locks FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update locks" ON poem_locks FOR UPDATE USING (true);
CREATE POLICY "Allow public delete locks" ON poem_locks FOR DELETE USING (true);

-- Presence: full public access for online users
CREATE POLICY "Allow public read presence" ON presence FOR SELECT USING (true);
CREATE POLICY "Allow public insert presence" ON presence FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update presence" ON presence FOR UPDATE USING (true);
CREATE POLICY "Allow public delete presence" ON presence FOR DELETE USING (true);
