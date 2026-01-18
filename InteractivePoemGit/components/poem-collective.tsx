"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { Poem, Presence, PoemLock, PoemWithLock } from "@/lib/types"
import { NicknameForm } from "./nickname-form"
import { OnlineUsers } from "./online-users"
import { PoemCard } from "./poem-card"
import { CursorOverlay } from "./cursor-overlay"
import { Feather, RefreshCw, MousePointer2, ScrollText } from "lucide-react"
import { Button } from "./ui/button"
import Link from "next/link"

const POEM_RESET_AFTER_MS = 3 * 60 * 1000 // 3 minutes after completion
const INACTIVE_USER_TIMEOUT_MS = 2 * 60 * 1000 // 2 minutes of inactivity
const ACTIVITY_CHECK_INTERVAL_MS = 30 * 1000 // Check every 30 seconds

function generateSessionId() {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

export function PoemCollective() {
  const [nickname, setNickname] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string>("")
  const [poems, setPoems] = useState<PoemWithLock[]>([])
  const [onlineUsers, setOnlineUsers] = useState<Presence[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCursors, setShowCursors] = useState(true)
  const lastActivityRef = useRef<number>(Date.now())

  useEffect(() => {
    const stored = sessionStorage.getItem("poem_session_id")
    if (stored) {
      setSessionId(stored)
    } else {
      const newId = generateSessionId()
      sessionStorage.setItem("poem_session_id", newId)
      setSessionId(newId)
    }
  }, [])

  useEffect(() => {
    const updateActivity = () => {
      lastActivityRef.current = Date.now()
    }

    window.addEventListener("mousemove", updateActivity)
    window.addEventListener("keydown", updateActivity)
    window.addEventListener("click", updateActivity)
    window.addEventListener("scroll", updateActivity)

    return () => {
      window.removeEventListener("mousemove", updateActivity)
      window.removeEventListener("keydown", updateActivity)
      window.removeEventListener("click", updateActivity)
      window.removeEventListener("scroll", updateActivity)
    }
  }, [])

  const fetchData = useCallback(async () => {
    const supabase = getSupabaseBrowserClient()

    const [poemsRes, locksRes, presenceRes] = await Promise.all([
      supabase.from("poems").select("*").order("created_at"),
      supabase.from("poem_locks").select("*"),
      supabase
        .from("presence")
        .select("*")
        .gte("last_seen", new Date(Date.now() - 60000).toISOString()),
    ])

    if (poemsRes.data) {
      const poemsWithLocks: PoemWithLock[] = poemsRes.data.map((poem: Poem) => ({
        ...poem,
        lock: locksRes.data?.find((l: PoemLock) => l.poem_id === poem.id) || null,
      }))
      setPoems(poemsWithLocks)
    }

    if (presenceRes.data) {
      setOnlineUsers(presenceRes.data)
    }

    setIsLoading(false)
  }, [])

  const checkAndResetCompletedPoems = useCallback(async () => {
    const supabase = getSupabaseBrowserClient()
    const now = Date.now()

    for (const poem of poems) {
      if (poem.filled_at && poem.filled_value && poem.filled_by) {
        const filledTime = new Date(poem.filled_at).getTime()
        if (now - filledTime > POEM_RESET_AFTER_MS) {
          // Save to history before resetting
          await supabase.from("poem_history").insert({
            poem_id: poem.id,
            poem_title: poem.title,
            poem_content: poem.content.replace("___", poem.filled_value),
            filled_word: poem.filled_value,
            filled_by: poem.filled_by,
            filled_at: poem.filled_at,
          })

          // Reset the poem
          await supabase
            .from("poems")
            .update({
              filled_value: null,
              filled_by: null,
              filled_at: null,
            })
            .eq("id", poem.id)
        }
      }
    }
  }, [poems])

  const checkInactivity = useCallback(async () => {
    if (!sessionId || !nickname) return

    const timeSinceActivity = Date.now() - lastActivityRef.current
    if (timeSinceActivity > INACTIVE_USER_TIMEOUT_MS) {
      const supabase = getSupabaseBrowserClient()
      // Remove user's presence and locks
      await supabase.from("presence").delete().eq("session_id", sessionId)
      await supabase.from("poem_locks").delete().eq("session_id", sessionId)
      // Reset state to show nickname form again
      setNickname(null)
      sessionStorage.removeItem("poem_session_id")
      const newId = generateSessionId()
      sessionStorage.setItem("poem_session_id", newId)
      setSessionId(newId)
    }
  }, [sessionId, nickname])

  const handleJoin = async (name: string) => {
    if (!sessionId) return

    const supabase = getSupabaseBrowserClient()

    await supabase.from("presence").upsert(
      {
        nickname: name,
        session_id: sessionId,
        last_seen: new Date().toISOString(),
      },
      { onConflict: "session_id" },
    )

    lastActivityRef.current = Date.now() // Reset activity on join
    setNickname(name)
  }

  useEffect(() => {
    if (!nickname || !sessionId) return

    fetchData()

    const supabase = getSupabaseBrowserClient()

    const maintenanceInterval = setInterval(async () => {
      // Update presence heartbeat
      await supabase.from("presence").upsert(
        {
          nickname,
          session_id: sessionId,
          last_seen: new Date().toISOString(),
        },
        { onConflict: "session_id" },
      )

      // Check and reset completed poems
      await checkAndResetCompletedPoems()

      // Check for user inactivity
      await checkInactivity()

      // Clean up stale locks (older than 60 seconds)
      await supabase
        .from("poem_locks")
        .delete()
        .lt("locked_at", new Date(Date.now() - 60000).toISOString())

      // Clean up stale presence (older than 2 minutes)
      await supabase
        .from("presence")
        .delete()
        .lt("last_seen", new Date(Date.now() - INACTIVE_USER_TIMEOUT_MS).toISOString())
    }, ACTIVITY_CHECK_INTERVAL_MS)

    const channel = supabase
      .channel("poem-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "poems" }, () => {
        fetchData()
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "poem_locks" }, () => {
        fetchData()
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "presence" }, () => {
        fetchData()
      })
      .subscribe()

    return () => {
      clearInterval(maintenanceInterval)
      supabase.removeChannel(channel)
      supabase.from("presence").delete().eq("session_id", sessionId)
      supabase.from("poem_locks").delete().eq("session_id", sessionId)
    }
  }, [nickname, sessionId, fetchData, checkAndResetCompletedPoems, checkInactivity])

  useEffect(() => {
    if (!sessionId) return

    const handleBeforeUnload = async () => {
      const supabase = getSupabaseBrowserClient()
      await supabase.from("presence").delete().eq("session_id", sessionId)
      await supabase.from("poem_locks").delete().eq("session_id", sessionId)
    }

    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [sessionId])

  if (!nickname) {
    return <NicknameForm onJoin={handleJoin} />
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-amber-50">
        <div className="flex items-center gap-3 text-amber-700">
          <RefreshCw className="w-6 h-6 animate-spin" />
          <span className="font-serif text-lg">Loading poems...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-amber-50">
      <CursorOverlay sessionId={sessionId} nickname={nickname} enabled={showCursors} />

      <header className="bg-white border-b border-amber-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
              <Feather className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h1 className="font-serif text-xl text-amber-900">Poem Collective</h1>
              <p className="text-xs text-amber-600">Fill the blanks together</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCursors(!showCursors)}
              className={`${showCursors ? "text-amber-700 bg-amber-100" : "text-amber-500"} hover:text-amber-900 hover:bg-amber-100`}
              title={showCursors ? "Hide other cursors" : "Show other cursors"}
            >
              <MousePointer2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-amber-700 hover:text-amber-900 hover:bg-amber-100"
            >
              <Link href="/history">
                <ScrollText className="w-4 h-4 mr-1" />
                History
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchData}
              className="text-amber-700 hover:text-amber-900 hover:bg-amber-100"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <OnlineUsers users={onlineUsers} currentSessionId={sessionId} />

        <div className="grid gap-6 md:grid-cols-2">
          {poems.map((poem) => (
            <PoemCard
              key={poem.id}
              poem={poem}
              currentNickname={nickname}
              currentSessionId={sessionId}
              onLockAcquired={fetchData}
              onLockReleased={fetchData}
            />
          ))}
        </div>

        {poems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-amber-600 font-serif">No poems available yet.</p>
          </div>
        )}
      </main>
    </div>
  )
}
