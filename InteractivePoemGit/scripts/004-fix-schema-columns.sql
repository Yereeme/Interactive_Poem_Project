-- Drop all existing tables first (in correct order due to foreign keys)
DROP TABLE IF EXISTS poem_locks CASCADE;
DROP TABLE IF EXISTS presence CASCADE;
DROP TABLE IF EXISTS poems CASCADE;

-- Create simplified poems table with single blank and word options
CREATE TABLE poems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  content TEXT NOT NULL,
  hint TEXT NOT NULL,
  word_options TEXT[] NOT NULL,
  filled_value TEXT,
  filled_by TEXT,
  filled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create presence table for online users (with session_id)
CREATE TABLE presence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname TEXT NOT NULL,
  session_id TEXT NOT NULL UNIQUE,
  last_seen TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create poem locks table for temporary editing locks (with session_id)
CREATE TABLE poem_locks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poem_id UUID NOT NULL REFERENCES poems(id) ON DELETE CASCADE,
  locked_by TEXT NOT NULL,
  session_id TEXT NOT NULL,
  locked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(poem_id)
);

-- Enable realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE poems;
ALTER PUBLICATION supabase_realtime ADD TABLE presence;
ALTER PUBLICATION supabase_realtime ADD TABLE poem_locks;

-- Insert sample poems with single blank and word options
INSERT INTO poems (title, author, content, hint, word_options) VALUES
(
  'The Road Not Taken',
  'Robert Frost',
  'Two roads diverged in a {{blank}} wood,
And sorry I could not travel both
And be one traveler, long I stood
And looked down one as far as I could
To where it bent in the undergrowth;',
  'color',
  ARRAY['yellow', 'golden', 'autumn', 'dark']
),
(
  'Hope is the Thing with Feathers',
  'Emily Dickinson',
  'Hope is the thing with feathers
That perches in the {{blank}},
And sings the tune without the words,
And never stops at all,',
  'place',
  ARRAY['soul', 'heart', 'mind', 'tree']
),
(
  'Stopping by Woods',
  'Robert Frost',
  'The woods are lovely, dark and {{blank}},
But I have promises to keep,
And miles to go before I sleep,
And miles to go before I sleep.',
  'adjective',
  ARRAY['deep', 'still', 'cold', 'vast']
),
(
  'I Wandered Lonely as a Cloud',
  'William Wordsworth',
  'I wandered lonely as a cloud
That floats on high o''er vales and hills,
When all at once I saw a crowd,
A host, of {{blank}} daffodils;',
  'color',
  ARRAY['golden', 'yellow', 'dancing', 'bright']
),
(
  'The Tyger',
  'William Blake',
  'Tyger Tyger, burning {{blank}},
In the forests of the night;
What immortal hand or eye,
Could frame thy fearful symmetry?',
  'intensity',
  ARRAY['bright', 'fierce', 'wild', 'strong']
),
(
  'Sonnet 18',
  'William Shakespeare',
  'Shall I compare thee to a summer''s {{blank}}?
Thou art more lovely and more temperate:
Rough winds do shake the darling buds of May,
And summer''s lease hath all too short a date.',
  'time',
  ARRAY['day', 'night', 'morn', 'eve']
);
