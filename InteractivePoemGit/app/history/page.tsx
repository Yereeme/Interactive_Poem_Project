import { createClient } from "@/lib/supabase/server"
import { HistoryWall } from "@/components/history-wall"

export const metadata = {
  title: "History Wall | Poem Collective",
  description: "A wall of all the poems that have been completed",
}

export default async function HistoryPage() {
  const supabase = await createClient()

  const { data: history } = await supabase
    .from("poem_history")
    .select("*")
    .order("filled_at", { ascending: false })
    .limit(100)

  const transformedHistory = (history || []).map((h: any) => ({
    ...h,
    completed_at: h.filled_at, // Map filled_at to completed_at for the component
  }))

  return <HistoryWall initialHistory={transformedHistory} />
}
