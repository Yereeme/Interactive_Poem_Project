"use client"

import type { Presence } from "@/lib/types"
import { Users } from "lucide-react"

interface OnlineUsersProps {
  users: Presence[]
  currentSessionId: string
}

export function OnlineUsers({ users, currentSessionId }: OnlineUsersProps) {
  return (
    <div className="bg-white border border-amber-200 rounded-lg p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <Users className="w-4 h-4 text-amber-700" />
        <h3 className="font-medium text-amber-900">Online Now ({users.length})</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {users.map((user) => (
          <div
            key={user.session_id}
            className={`px-3 py-1 rounded-full text-sm ${
              user.session_id === currentSessionId ? "bg-amber-700 text-white" : "bg-amber-100 text-amber-800"
            }`}
          >
            {user.nickname}
            {user.session_id === currentSessionId && " (you)"}
          </div>
        ))}
      </div>
    </div>
  )
}
