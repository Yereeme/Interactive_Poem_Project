"use client"

import { useEffect, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Clock, User } from "lucide-react"
import Link from "next/link"
import type { PoemHistoryEntry } from "@/lib/types"

interface HistoryWallProps {
  initialHistory: PoemHistoryEntry[]
}

export function HistoryWall({ initialHistory }: HistoryWallProps) {
  const [history, setHistory] = useState<PoemHistoryEntry[]>(initialHistory)

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    // Subscribe to new history entries
    const channel = supabase
      .channel("history-updates")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "poem_history" }, (payload) => {
        setHistory((prev) => [payload.new as PoemHistoryEntry, ...prev])
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    })
  }

  const renderContent = (content: string, filledWord: string) => {
    const parts = content.split("___")
    if (parts.length === 2) {
      return (
        <>
          {parts[0]}
          <span className="font-semibold text-primary underline decoration-2 underline-offset-2">{filledWord}</span>
          {parts[1]}
        </>
      )
    }
    return content.replace("___", filledWord)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div>
              <h1 className="text-xl font-serif font-semibold">History Wall</h1>
              <p className="text-sm text-muted-foreground">{history.length} poems completed</p>
            </div>
          </div>
        </div>
      </header>

      {/* Wall */}
      <main className="container mx-auto px-4 py-8">
        {history.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">No poems have been completed yet.</p>
            <p className="text-sm text-muted-foreground mt-2">Be the first to fill in a blank!</p>
            <Button asChild className="mt-4">
              <Link href="/">Start Filling Poems</Link>
            </Button>
          </div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
            {history.map((entry) => (
              <Card
                key={entry.id}
                className="break-inside-avoid border-border/50 hover:border-primary/30 transition-colors"
              >
                <CardContent className="p-5">
                  <div className="mb-3">
                    <h3 className="font-serif font-semibold text-lg">{entry.poem_title}</h3>
                    {entry.poem_author && (
                      <p className="text-sm text-muted-foreground italic">by {entry.poem_author}</p>
                    )}
                  </div>
                  <p className="font-serif text-foreground/90 whitespace-pre-line leading-relaxed">
                    {renderContent(entry.poem_content, entry.filled_word)}
                  </p>
                  <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {entry.filled_by}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(entry.completed_at)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
