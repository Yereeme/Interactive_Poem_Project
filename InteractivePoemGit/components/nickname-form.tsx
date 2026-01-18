"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Feather } from "lucide-react"

interface NicknameFormProps {
  onJoin: (nickname: string) => void
}

export function NicknameForm({ onJoin }: NicknameFormProps) {
  const [nickname, setNickname] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = nickname.trim()
    if (trimmed.length < 2) {
      setError("Nickname must be at least 2 characters")
      return
    }
    if (trimmed.length > 20) {
      setError("Nickname must be 20 characters or less")
      return
    }
    onJoin(trimmed)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-amber-50 p-4">
      <Card className="w-full max-w-md border-amber-200 bg-white shadow-lg">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
            <Feather className="w-8 h-8 text-amber-700" />
          </div>
          <CardTitle className="text-2xl font-serif text-amber-900">Poem Collective</CardTitle>
          <CardDescription className="text-amber-700">
            Join others in filling the blanks of beautiful poems together
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Input
                type="text"
                placeholder="Enter your nickname..."
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value)
                  setError("")
                }}
                className="border-amber-200 focus:border-amber-400 focus:ring-amber-400 bg-amber-50/50"
                autoFocus
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
            <Button
              type="submit"
              className="w-full bg-amber-700 hover:bg-amber-800 text-white"
              disabled={!nickname.trim()}
            >
              Join the Collective
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
