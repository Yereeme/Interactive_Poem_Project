export interface Poem {
  id: string
  title: string
  author: string | null // Added author field
  content: string
  hint: string
  word_options: string[]
  filled_value: string | null
  filled_by: string | null
  filled_at: string | null
  created_at: string
}

export interface Presence {
  id: string
  nickname: string
  session_id: string
  last_seen: string
  created_at: string
}

export interface PoemLock {
  id: string
  poem_id: string
  locked_by: string
  session_id: string
  locked_at: string
}

export interface PoemWithLock extends Poem {
  lock: PoemLock | null
}

export interface PoemHistory {
  id: string
  poem_id: string
  poem_title: string
  poem_content: string
  filled_word: string
  filled_by: string
  filled_at: string
  created_at: string
}

export interface PoemHistoryEntry {
  id: string
  poem_id: string
  poem_title: string
  poem_author: string | null
  poem_content: string
  filled_word: string
  filled_by: string
  completed_at: string
}
