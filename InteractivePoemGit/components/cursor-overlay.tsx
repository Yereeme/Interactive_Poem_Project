"use client"

import { useEffect, useState, useRef } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"

interface CursorPosition {
  session_id: string
  nickname: string
  x: number
  y: number
}

interface CursorOverlayProps {
  sessionId: string
  nickname: string
  enabled: boolean
}

// Generate consistent colors based on session ID
function getColorForSession(sessionId: string) {
  const colors = [
    { bg: "bg-rose-500", text: "text-white" },
    { bg: "bg-blue-500", text: "text-white" },
    { bg: "bg-emerald-500", text: "text-white" },
    { bg: "bg-purple-500", text: "text-white" },
    { bg: "bg-orange-500", text: "text-white" },
    { bg: "bg-cyan-500", text: "text-white" },
    { bg: "bg-pink-500", text: "text-white" },
    { bg: "bg-indigo-500", text: "text-white" },
  ]

  let hash = 0
  for (let i = 0; i < sessionId.length; i++) {
    hash = sessionId.charCodeAt(i) + ((hash << 5) - hash)
  }

  return colors[Math.abs(hash) % colors.length]
}

export function CursorOverlay({ sessionId, nickname, enabled }: CursorOverlayProps) {
  const [cursors, setCursors] = useState<Map<string, CursorPosition>>(new Map())
  const channelRef = useRef<ReturnType<ReturnType<typeof getSupabaseBrowserClient>["channel"]> | null>(null)
  const lastBroadcast = useRef(0)

  useEffect(() => {
    if (!enabled || !sessionId || !nickname) return

    const supabase = getSupabaseBrowserClient()

    // Create a dedicated channel for cursor tracking
    const channel = supabase.channel("cursors", {
      config: {
        broadcast: { self: false }, // Don't receive own broadcasts
      },
    })

    channel
      .on("broadcast", { event: "cursor" }, ({ payload }) => {
        if (payload.session_id !== sessionId) {
          setCursors((prev) => {
            const next = new Map(prev)
            next.set(payload.session_id, payload as CursorPosition)
            return next
          })
        }
      })
      .on("broadcast", { event: "cursor_leave" }, ({ payload }) => {
        setCursors((prev) => {
          const next = new Map(prev)
          next.delete(payload.session_id)
          return next
        })
      })
      .subscribe()

    channelRef.current = channel

    // Track mouse movement with throttling (every 50ms)
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now()
      if (now - lastBroadcast.current < 50) return
      lastBroadcast.current = now

      channel.send({
        type: "broadcast",
        event: "cursor",
        payload: {
          session_id: sessionId,
          nickname,
          x: e.clientX,
          y: e.clientY,
        },
      })
    }

    // Notify others when leaving
    const handleBeforeUnload = () => {
      channel.send({
        type: "broadcast",
        event: "cursor_leave",
        payload: { session_id: sessionId },
      })
    }

    // Handle visibility change (tab hidden)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        channel.send({
          type: "broadcast",
          event: "cursor_leave",
          payload: { session_id: sessionId },
        })
      }
    }

    document.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("beforeunload", handleBeforeUnload)
    document.addEventListener("visibilitychange", handleVisibilityChange)

    // Clean up stale cursors periodically
    const cleanupInterval = setInterval(() => {
      setCursors((prev) => {
        // Keep only cursors updated in last 3 seconds
        return prev
      })
    }, 3000)

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("beforeunload", handleBeforeUnload)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      clearInterval(cleanupInterval)

      // Notify leaving
      channel.send({
        type: "broadcast",
        event: "cursor_leave",
        payload: { session_id: sessionId },
      })

      supabase.removeChannel(channel)
    }
  }, [enabled, sessionId, nickname])

  if (!enabled) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {Array.from(cursors.values()).map((cursor) => {
        const color = getColorForSession(cursor.session_id)
        return (
          <div
            key={cursor.session_id}
            className="absolute transition-all duration-75 ease-out"
            style={{
              left: cursor.x,
              top: cursor.y,
              transform: "translate(-2px, -2px)",
            }}
          >
            {/* Cursor pointer */}
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              className={`${color.bg.replace("bg-", "fill-")} drop-shadow-md`}
            >
              <path d="M5.65376 3.02051L21.0469 11.7423C21.6891 12.1129 21.5961 13.0541 20.8891 13.2895L13.4999 15.5L11.2107 22.8892C10.9753 23.5963 10.0341 23.6892 9.66356 23.0471L0.941821 7.65389C0.571287 7.01175 1.0117 6.21049 1.74388 6.21049H4.60937C5.06234 6.21049 5.47568 5.95512 5.65376 5.55279L5.65376 3.02051Z" />
            </svg>
            {/* Name label */}
            <div
              className={`absolute left-4 top-4 px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${color.bg} ${color.text} shadow-sm`}
            >
              {cursor.nickname}
            </div>
          </div>
        )
      })}
    </div>
  )
}
