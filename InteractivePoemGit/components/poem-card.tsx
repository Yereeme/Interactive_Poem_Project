"use client"

import { useState, useEffect, useCallback } from "react"
import type { PoemWithLock } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Lock, Unlock, Clock, Check, RotateCcw } from "lucide-react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"

interface PoemCardProps {
  poem: PoemWithLock
  currentNickname: string
  currentSessionId: string
  onLockAcquired: () => void
  onLockReleased: () => void
}

const LOCK_TIMEOUT_SECONDS = 60

export function PoemCard({ poem, currentNickname, currentSessionId, onLockAcquired, onLockReleased }: PoemCardProps) {
  const [selectedWord, setSelectedWord] = useState<string | null>(null)
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isLockedByMe = poem.lock?.session_id === currentSessionId
  const isLockedByOther = poem.lock && poem.lock.session_id !== currentSessionId
  const isFilled = !!poem.filled_value

  useEffect(() => {
    console.log("[v0] PoemCard rendered:", {
      poemId: poem.id,
      title: poem.title,
      wordOptions: poem.word_options,
      lock: poem.lock,
      isLockedByMe,
      isLockedByOther,
      isFilled,
      currentSessionId,
    })
  }, [poem, isLockedByMe, isLockedByOther, isFilled, currentSessionId])

  // Timer for lock countdown
  useEffect(() => {
    if (!poem.lock) {
      setTimeRemaining(null)
      return
    }

    const lockTime = new Date(poem.lock.locked_at).getTime()
    const updateTimer = () => {
      const elapsed = (Date.now() - lockTime) / 1000
      const remaining = Math.max(0, LOCK_TIMEOUT_SECONDS - elapsed)
      setTimeRemaining(Math.ceil(remaining))

      if (remaining <= 0 && isLockedByMe) {
        releaseLock()
      }
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [poem.lock, isLockedByMe])

  const acquireLock = async () => {
    console.log("[v0] Attempting to acquire lock for poem:", poem.id)
    const supabase = getSupabaseBrowserClient()

    // Delete any expired locks first
    const { error: deleteError } = await supabase
      .from("poem_locks")
      .delete()
      .eq("poem_id", poem.id)
      .lt("locked_at", new Date(Date.now() - LOCK_TIMEOUT_SECONDS * 1000).toISOString())

    console.log("[v0] Cleared expired locks, error:", deleteError)

    // Try to acquire lock
    const { data, error } = await supabase
      .from("poem_locks")
      .insert({
        poem_id: poem.id,
        locked_by: currentNickname,
        session_id: currentSessionId,
      })
      .select()

    console.log("[v0] Lock insert result:", { data, error })

    if (!error) {
      onLockAcquired()
    }
  }

  const releaseLock = useCallback(async () => {
    console.log("[v0] Releasing lock for poem:", poem.id)
    const supabase = getSupabaseBrowserClient()
    const { error } = await supabase
      .from("poem_locks")
      .delete()
      .eq("poem_id", poem.id)
      .eq("session_id", currentSessionId)
    console.log("[v0] Lock release result:", { error })

    setSelectedWord(null)
    onLockReleased()
  }, [poem.id, currentSessionId, onLockReleased])

  const submitWord = async () => {
    if (!selectedWord) return

    console.log("[v0] Submitting word:", selectedWord)
    setIsSubmitting(true)
    const supabase = getSupabaseBrowserClient()

    const { error } = await supabase
      .from("poems")
      .update({
        filled_value: selectedWord,
        filled_by: currentNickname,
        filled_at: new Date().toISOString(),
      })
      .eq("id", poem.id)

    console.log("[v0] Submit result:", { error })

    await releaseLock()
    setIsSubmitting(false)
  }

  const resetPoem = async () => {
    setIsSubmitting(true)
    const supabase = getSupabaseBrowserClient()

    await supabase
      .from("poems")
      .update({
        filled_value: null,
        filled_by: null,
        filled_at: null,
      })
      .eq("id", poem.id)

    setIsSubmitting(false)
  }

  // Render poem content with the blank
  const renderContent = () => {
    const parts = poem.content.split("{{blank}}")

    return (
      <>
        <span className="whitespace-pre-wrap">{parts[0]}</span>
        {isFilled ? (
          <span
            className="inline-block px-3 py-1 mx-1 bg-emerald-100 text-emerald-800 rounded-lg font-semibold"
            title={poem.filled_by ? `Filled by ${poem.filled_by}` : undefined}
          >
            {poem.filled_value}
          </span>
        ) : (
          <span className="inline-block px-3 py-1 mx-1 bg-amber-100 text-amber-600 rounded-lg border-2 border-dashed border-amber-300 font-medium">
            {poem.hint || "___"}
          </span>
        )}
        <span className="whitespace-pre-wrap">{parts[1]}</span>
      </>
    )
  }

  return (
    <Card
      className={`border-amber-200 bg-white shadow-sm transition-all ${
        isLockedByOther ? "opacity-60" : ""
      } ${isLockedByMe ? "ring-2 ring-amber-500 shadow-lg" : ""}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="text-xl font-serif text-amber-900">{poem.title}</CardTitle>
            <p className="text-sm text-amber-600 italic">— {poem.author}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {isFilled && (
              <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                <Check className="w-3 h-3" /> Complete
              </span>
            )}
            {poem.lock && (
              <span
                className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                  isLockedByMe ? "bg-amber-100 text-amber-800" : "bg-red-50 text-red-700"
                }`}
              >
                <Lock className="w-3 h-3" />
                {isLockedByMe ? "Your turn" : poem.lock.locked_by}
                {timeRemaining !== null && (
                  <span className="flex items-center gap-0.5 ml-1">
                    <Clock className="w-3 h-3" /> {timeRemaining}s
                  </span>
                )}
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="font-serif text-amber-800 leading-relaxed text-lg">{renderContent()}</p>

        {/* Word options - only show when editing */}
        {isLockedByMe && !isFilled && (
          <div className="space-y-3 pt-2 border-t border-amber-100">
            <p className="text-sm text-amber-600 font-medium">Choose a word:</p>
            <div className="flex flex-wrap gap-2">
              {(poem.word_options || []).map((word) => (
                <button
                  key={word}
                  onClick={() => setSelectedWord(word)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedWord === word
                      ? "bg-amber-700 text-white shadow-md scale-105"
                      : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
                  }`}
                >
                  {word}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          {!poem.lock && !isFilled && (
            <Button onClick={acquireLock} size="sm" className="bg-amber-700 hover:bg-amber-800 text-white">
              <Unlock className="w-4 h-4 mr-1" />
              Fill this blank
            </Button>
          )}

          {isLockedByMe && !isFilled && (
            <>
              <Button
                onClick={submitWord}
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                disabled={isSubmitting || !selectedWord}
              >
                <Check className="w-4 h-4 mr-1" />
                Confirm
              </Button>
              <Button
                onClick={releaseLock}
                size="sm"
                variant="outline"
                className="border-amber-300 text-amber-700 hover:bg-amber-50 bg-transparent"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </>
          )}

          {isFilled && !poem.lock && (
            <Button
              onClick={resetPoem}
              size="sm"
              variant="outline"
              className="border-amber-300 text-amber-700 hover:bg-amber-50 bg-transparent"
              disabled={isSubmitting}
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Reset
            </Button>
          )}

          {isLockedByOther && <p className="text-sm text-red-600 italic">Being edited by {poem.lock?.locked_by}...</p>}
        </div>
      </CardContent>
    </Card>
  )
}
