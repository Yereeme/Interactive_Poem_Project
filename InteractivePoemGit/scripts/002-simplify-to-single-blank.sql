-- Drop old tables and start fresh with simpler structure
DROP TABLE IF EXISTS poem_locks CASCADE;
DROP TABLE IF EXISTS poem_blanks CASCADE;
DROP TABLE IF EXISTS poems CASCADE;

-- Create simplified poems table with single blank and word options
CREATE TABLE poems (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL, -- Content with single {{blank}} placeholder
  hint TEXT NOT NULL, -- Hint for the blank (e.g., "emotion", "color")
  word_options TEXT[] NOT NULL, -- Array of word choices
  filled_value TEXT, -- The selected word
  filled_by TEXT, -- Nickname of user who filled it
  filled_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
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
  locked_by TEXT NOT NULL,
  session_id TEXT NOT NULL,
  locked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE poems ENABLE ROW LEVEL SECURITY;
ALTER TABLE presence ENABLE ROW LEVEL SECURITY;
ALTER TABLE poem_locks ENABLE ROW LEVEL SECURITY;

-- Create policies for public access
CREATE POLICY "Allow public read on poems" ON poems FOR SELECT USING (true);
CREATE POLICY "Allow public update on poems" ON poems FOR UPDATE USING (true);

CREATE POLICY "Allow public read on presence" ON presence FOR SELECT USING (true);
CREATE POLICY "Allow public insert on presence" ON presence FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on presence" ON presence FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on presence" ON presence FOR DELETE USING (true);

CREATE POLICY "Allow public read on poem_locks" ON poem_locks FOR SELECT USING (true);
CREATE POLICY "Allow public insert on poem_locks" ON poem_locks FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on poem_locks" ON poem_locks FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on poem_locks" ON poem_locks FOR DELETE USING (true);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE poems;
ALTER PUBLICATION supabase_realtime ADD TABLE presence;
ALTER PUBLICATION supabase_realtime ADD TABLE poem_locks;

-- Insert sample poems with single blanks and word options
INSERT INTO poems (id, title, content, hint, word_options) VALUES 
  (
    '11111111-1111-1111-1111-111111111111',
    'Morning Light',
    'The {{blank}} sun rises over the mountains, painting the sky in hues of gold and rose.',
    'adjective',
    ARRAY['radiant', 'gentle', 'fierce', 'sleepy', 'ancient']
  ),
  (
    '22222222-2222-2222-2222-222222222222', 
    'Ocean Dreams',
    'Waves crash against the shore, carrying whispers of {{blank}} from distant lands.',
    'emotion',
    ARRAY['longing', 'joy', 'mystery', 'sorrow', 'hope']
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'City Night',
    'Neon lights flicker through the {{blank}} streets, where strangers become shadows.',
    'adjective',
    ARRAY['empty', 'bustling', 'rain-soaked', 'forgotten', 'electric']
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    'Forest Whispers',
    'Ancient trees stand tall, their leaves {{blank}} secrets to the wind.',
    'verb',
    ARRAY['whisper', 'surrender', 'guard', 'scatter', 'embrace']
  ),
  (
    '55555555-5555-5555-5555-555555555555',
    'Winter Song',
    'Snow falls softly on the {{blank}} earth, blanketing the world in silence.',
    'adjective',
    ARRAY['sleeping', 'weary', 'patient', 'barren', 'hopeful']
  ),
  (
    '66666666-6666-6666-6666-666666666666',
    'Desert Wind',
    'The wind carries grains of sand across the dunes, each one a {{blank}} waiting to be told.',
    'noun',
    ARRAY['story', 'secret', 'memory', 'promise', 'dream']
  );
