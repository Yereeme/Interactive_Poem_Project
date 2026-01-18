import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminDashboard } from "@/components/admin/admin-dashboard"

export default async function AdminPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login?redirect=/admin")
  }

  // Verify admin status
  const { data: adminUser } = await supabase.from("admin_users").select("*").eq("user_id", user.id).single()

  if (!adminUser) {
    redirect("/auth/unauthorized")
  }

  // Fetch initial data
  const { data: poems } = await supabase.from("poems").select("*").order("created_at", { ascending: false })

  const { data: settings } = await supabase.from("app_settings").select("*")

  const { data: historyCount } = await supabase.from("poem_history").select("id", { count: "exact", head: true })

  return (
    <AdminDashboard
      initialPoems={poems || []}
      initialSettings={settings || []}
      historyCount={historyCount?.length || 0}
      userEmail={user.email || ""}
    />
  )
}
