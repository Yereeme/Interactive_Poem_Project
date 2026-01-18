-- Create poems table
CREATE TABLE poems (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL, -- Original content with placeholders like {{blank:noun}} or {{blank:verb}}
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create poem_blanks table to track individual blanks in poems
CREATE TABLE poem_blanks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  poem_id UUID REFERENCES poems(id) ON DELETE CASCADE,
  blank_index INTEGER NOT NULL, -- Order of blank in the poem
  hint TEXT NOT NULL, -- e.g., "noun", "verb", "adjective"
  filled_value TEXT, -- The value filled in by a user
  filled_by TEXT, -- Nickname of user who filled it
  filled_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(poem_id, blank_index)
);

-- Create presence table for tracking online users
CREATE TABLE presence (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nickname TEXT NOT NULL,
  session_id TEXT UNIQUE NOT NULL,
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create poem_locks table to track who's editing a poem
CREATE TABLE poem_locks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  poem_id UUID REFERENCES poems(id) ON DELETE CASCADE UNIQUE,
  locked_by TEXT NOT NULL, -- Nickname
  session_id TEXT NOT NULL,
  locked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE poems ENABLE ROW LEVEL SECURITY;
ALTER TABLE poem_blanks ENABLE ROW LEVEL SECURITY;
ALTER TABLE presence ENABLE ROW LEVEL SECURITY;
ALTER TABLE poem_locks ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (anonymous users)
CREATE POLICY "Allow public read on poems" ON poems FOR SELECT USING (true);
CREATE POLICY "Allow public read on poem_blanks" ON poem_blanks FOR SELECT USING (true);
CREATE POLICY "Allow public update on poem_blanks" ON poem_blanks FOR UPDATE USING (true);

CREATE POLICY "Allow public read on presence" ON presence FOR SELECT USING (true);
CREATE POLICY "Allow public insert on presence" ON presence FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on presence" ON presence FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on presence" ON presence FOR DELETE USING (true);

CREATE POLICY "Allow public read on poem_locks" ON poem_locks FOR SELECT USING (true);
CREATE POLICY "Allow public insert on poem_locks" ON poem_locks FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on poem_locks" ON poem_locks FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on poem_locks" ON poem_locks FOR DELETE USING (true);

-- Enable realtime for these tables
ALTER PUBLICATION supabase_realtime ADD TABLE poems;
ALTER PUBLICATION supabase_realtime ADD TABLE poem_blanks;
ALTER PUBLICATION supabase_realtime ADD TABLE presence;
ALTER PUBLICATION supabase_realtime ADD TABLE poem_locks;

-- Insert sample poems
INSERT INTO poems (id, title, content) VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Morning Light', 'The {{blank:adjective}} sun rises over the {{blank:noun}}, casting {{blank:adjective}} shadows across the {{blank:noun}}. Birds {{blank:verb}} in the distance.'),
  ('22222222-2222-2222-2222-222222222222', 'Ocean Dreams', 'Waves {{blank:verb}} against the {{blank:adjective}} shore, while {{blank:noun}} dance in the {{blank:adjective}} breeze. The {{blank:noun}} calls to me.'),
  ('33333333-3333-3333-3333-333333333333', 'City Night', 'Neon lights {{blank:verb}} through the {{blank:adjective}} streets. A {{blank:noun}} walks alone, searching for {{blank:noun}} in the {{blank:adjective}} darkness.'),
  ('44444444-4444-4444-4444-444444444444', 'Forest Whispers', 'Ancient {{blank:noun}} stand tall, their {{blank:adjective}} leaves {{blank:verb}} secrets. A {{blank:noun}} scurries past, leaving {{blank:adjective}} footprints.');

-- Insert blanks for each poem
-- Morning Light blanks
INSERT INTO poem_blanks (poem_id, blank_index, hint) VALUES 
  ('11111111-1111-1111-1111-111111111111', 0, 'adjective'),
  ('11111111-1111-1111-1111-111111111111', 1, 'noun'),
  ('11111111-1111-1111-1111-111111111111', 2, 'adjective'),
  ('11111111-1111-1111-1111-111111111111', 3, 'noun'),
  ('11111111-1111-1111-1111-111111111111', 4, 'verb');

-- Ocean Dreams blanks
INSERT INTO poem_blanks (poem_id, blank_index, hint) VALUES 
  ('22222222-2222-2222-2222-222222222222', 0, 'verb'),
  ('22222222-2222-2222-2222-222222222222', 1, 'adjective'),
  ('22222222-2222-2222-2222-222222222222', 2, 'noun'),
  ('22222222-2222-2222-2222-222222222222', 3, 'adjective'),
  ('22222222-2222-2222-2222-222222222222', 4, 'noun');

-- City Night blanks
INSERT INTO poem_blanks (poem_id, blank_index, hint) VALUES 
  ('33333333-3333-3333-3333-333333333333', 0, 'verb'),
  ('33333333-3333-3333-3333-333333333333', 1, 'adjective'),
  ('33333333-3333-3333-3333-333333333333', 2, 'noun'),
  ('33333333-3333-3333-3333-333333333333', 3, 'noun'),
  ('33333333-3333-3333-3333-333333333333', 4, 'adjective');

-- Forest Whispers blanks
INSERT INTO poem_blanks (poem_id, blank_index, hint) VALUES 
  ('44444444-4444-4444-4444-444444444444', 0, 'noun'),
  ('44444444-4444-4444-4444-444444444444', 1, 'adjective'),
  ('44444444-4444-4444-4444-444444444444', 2, 'verb'),
  ('44444444-4444-4444-4444-444444444444', 3, 'noun'),
  ('44444444-4444-4444-4444-444444444444', 4, 'adjective');
