"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Save } from "lucide-react"

interface AppSetting {
  id: string
  key: string
  value: string
  updated_at: string
}

interface SettingsPanelProps {
  settings: AppSetting[]
  onRefresh: () => void
}

export function SettingsPanel({ settings, onRefresh }: SettingsPanelProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [localSettings, setLocalSettings] = useState<Record<string, string>>(
    settings.reduce((acc, s) => ({ ...acc, [s.key]: s.value }), {}),
  )
  const supabase = createClient()

  const handleSave = async () => {
    setIsLoading(true)

    for (const [key, value] of Object.entries(localSettings)) {
      await supabase.from("app_settings").update({ value, updated_at: new Date().toISOString() }).eq("key", key)
    }

    setIsLoading(false)
    onRefresh()
  }

  const updateSetting = (key: string, value: string) => {
    setLocalSettings((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Timing Settings</CardTitle>
          <CardDescription>Configure auto-reset and timeout durations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="auto_reset">Auto-Reset Delay (minutes)</Label>
            <p className="text-sm text-muted-foreground">
              How long after a poem is filled before it resets for others to try.
            </p>
            <Input
              id="auto_reset"
              type="number"
              min="1"
              max="60"
              value={localSettings["auto_reset_minutes"] || "2"}
              onChange={(e) => updateSetting("auto_reset_minutes", e.target.value)}
              className="w-32"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="inactive">Inactive User Timeout (minutes)</Label>
            <p className="text-sm text-muted-foreground">
              How long before inactive users are removed from the online list.
            </p>
            <Input
              id="inactive"
              type="number"
              min="1"
              max="30"
              value={localSettings["inactive_timeout_minutes"] || "3"}
              onChange={(e) => updateSetting("inactive_timeout_minutes", e.target.value)}
              className="w-32"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="lock">Lock Duration (seconds)</Label>
            <p className="text-sm text-muted-foreground">How long a user has exclusive access when filling a poem.</p>
            <Input
              id="lock"
              type="number"
              min="15"
              max="300"
              value={localSettings["lock_duration_seconds"] || "60"}
              onChange={(e) => updateSetting("lock_duration_seconds", e.target.value)}
              className="w-32"
            />
          </div>

          <Button onClick={handleSave} disabled={isLoading} className="mt-4">
            <Save className="w-4 h-4 mr-2" />
            {isLoading ? "Saving..." : "Save Settings"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Admin Setup Instructions</CardTitle>
          <CardDescription>How to add new admins to the system</CardDescription>
        </CardHeader>
        <CardContent className="prose prose-sm dark:prose-invert">
          <p className="text-muted-foreground">
            To add a new admin, they must first sign up via the login page (which will fail initially). Then run this
            SQL in your Supabase dashboard or as a script:
          </p>
          <pre className="bg-muted p-3 rounded text-xs overflow-x-auto">
            {`-- Replace with the user's email after they sign up
INSERT INTO admin_users (user_id, email)
SELECT id, email FROM auth.users 
WHERE email = 'new-admin@example.com';`}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}
