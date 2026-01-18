-- Create poem_history table to preserve all completions
CREATE TABLE IF NOT EXISTS poem_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poem_id UUID NOT NULL,
  poem_title TEXT NOT NULL,
  poem_content TEXT NOT NULL,
  filled_word TEXT NOT NULL,
  filled_by TEXT NOT NULL,
  filled_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE poem_history ENABLE ROW LEVEL SECURITY;

-- Allow public read/write for anonymous users
CREATE POLICY "Allow public read on poem_history" ON poem_history FOR SELECT USING (true);
CREATE POLICY "Allow public insert on poem_history" ON poem_history FOR INSERT WITH CHECK (true);

-- Add to realtime
ALTER PUBLICATION supabase_realtime ADD TABLE poem_history;
