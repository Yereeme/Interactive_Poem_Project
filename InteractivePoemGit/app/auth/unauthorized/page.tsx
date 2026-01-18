import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldX } from "lucide-react"
import Link from "next/link"

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 bg-background">
      <div className="w-full max-w-sm">
        <Card className="border-destructive/20">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <ShieldX className="w-6 h-6 text-destructive" />
            </div>
            <CardTitle className="text-2xl font-serif">Access Denied</CardTitle>
            <CardDescription>You don&apos;t have permission to access the admin area.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button asChild variant="outline">
              <Link href="/">Back to Poem Collective</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/auth/login">Try another account</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
