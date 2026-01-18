"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PoemManager } from "./poem-manager"
import { SettingsPanel } from "./settings-panel"
import { LogOut, BookOpen, Settings, History, Home } from "lucide-react"
import Link from "next/link"
import type { Poem } from "@/lib/types"

interface AppSetting {
  id: string
  key: string
  value: string
  updated_at: string
}

interface AdminDashboardProps {
  initialPoems: Poem[]
  initialSettings: AppSetting[]
  historyCount: number
  userEmail: string
}

export function AdminDashboard({ initialPoems, initialSettings, historyCount, userEmail }: AdminDashboardProps) {
  const [poems, setPoems] = useState<Poem[]>(initialPoems)
  const [settings, setSettings] = useState<AppSetting[]>(initialSettings)
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/")
  }

  const refreshPoems = async () => {
    const { data } = await supabase.from("poems").select("*").order("created_at", { ascending: false })
    if (data) setPoems(data)
  }

  const refreshSettings = async () => {
    const { data } = await supabase.from("app_settings").select("*")
    if (data) setSettings(data)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-serif font-semibold">Admin Dashboard</h1>
            <span className="text-sm text-muted-foreground">Logged in as {userEmail}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/">
                <Home className="w-4 h-4 mr-2" />
                View Site
              </Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/history">
                <History className="w-4 h-4 mr-2" />
                History Wall
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Poems</CardDescription>
              <CardTitle className="text-3xl">{poems.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Currently Filled</CardDescription>
              <CardTitle className="text-3xl">{poems.filter((p) => p.filled_value).length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Completions (All Time)</CardDescription>
              <CardTitle className="text-3xl">{historyCount}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="poems" className="space-y-4">
          <TabsList>
            <TabsTrigger value="poems" className="gap-2">
              <BookOpen className="w-4 h-4" />
              Poems
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="w-4 h-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="poems">
            <PoemManager poems={poems} onRefresh={refreshPoems} />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsPanel settings={settings} onRefresh={refreshSettings} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
