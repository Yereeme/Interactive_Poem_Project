"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, RotateCcw, Check } from "lucide-react"
import type { Poem } from "@/lib/types"

interface PoemManagerProps {
  poems: Poem[]
  onRefresh: () => void
}

export function PoemManager({ poems, onRefresh }: PoemManagerProps) {
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingPoem, setEditingPoem] = useState<Poem | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  // Form state
  const [title, setTitle] = useState("")
  const [author, setAuthor] = useState("")
  const [content, setContent] = useState("")
  const [hint, setHint] = useState("")
  const [wordOptions, setWordOptions] = useState("")

  const resetForm = () => {
    setTitle("")
    setAuthor("")
    setContent("")
    setHint("")
    setWordOptions("")
    setEditingPoem(null)
  }

  const openEditDialog = (poem: Poem) => {
    setEditingPoem(poem)
    setTitle(poem.title)
    setAuthor(poem.author || "")
    setContent(poem.content)
    setHint(poem.hint)
    setWordOptions(poem.word_options.join(", "))
  }

  const handleSave = async () => {
    setIsLoading(true)
    const options = wordOptions
      .split(",")
      .map((w) => w.trim())
      .filter(Boolean)

    if (editingPoem) {
      // Update
      await supabase
        .from("poems")
        .update({
          title,
          author: author || null,
          content,
          hint,
          word_options: options,
        })
        .eq("id", editingPoem.id)
    } else {
      // Insert
      await supabase.from("poems").insert({
        title,
        author: author || null,
        content,
        hint,
        word_options: options,
      })
    }

    setIsLoading(false)
    setIsAddOpen(false)
    resetForm()
    onRefresh()
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this poem?")) return
    await supabase.from("poems").delete().eq("id", id)
    onRefresh()
  }

  const handleReset = async (id: string) => {
    await supabase.from("poems").update({ filled_value: null, filled_by: null, filled_at: null }).eq("id", id)
    onRefresh()
  }

  const handleResetAll = async () => {
    if (!confirm("Reset all poems? This will clear all filled values.")) return
    await supabase
      .from("poems")
      .update({ filled_value: null, filled_by: null, filled_at: null })
      .not("filled_value", "is", null)
    onRefresh()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Manage Poems</CardTitle>
            <CardDescription>Add, edit, or remove poems from the collection</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleResetAll}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset All
            </Button>
            <Dialog
              open={isAddOpen}
              onOpenChange={(open) => {
                setIsAddOpen(open)
                if (!open) resetForm()
              }}
            >
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Poem
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Add New Poem</DialogTitle>
                  <DialogDescription>Use ___ to mark the blank in the content.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="The Road Not Taken"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="author">Author (optional)</Label>
                    <Input
                      id="author"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="Robert Frost"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="content">Content (use ___ for blank)</Label>
                    <Textarea
                      id="content"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Two roads diverged in a ___ wood..."
                      rows={4}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="hint">Hint for blank</Label>
                    <Input id="hint" value={hint} onChange={(e) => setHint(e.target.value)} placeholder="color" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="options">Word Options (comma-separated)</Label>
                    <Input
                      id="options"
                      value={wordOptions}
                      onChange={(e) => setWordOptions(e.target.value)}
                      placeholder="yellow, golden, autumn, dark"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddOpen(false)
                      resetForm()
                    }}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSave} disabled={isLoading || !title || !content || !hint || !wordOptions}>
                    {isLoading ? "Saving..." : "Save Poem"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Hint</TableHead>
              <TableHead>Options</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {poems.map((poem) => (
              <TableRow key={poem.id}>
                <TableCell className="font-medium">{poem.title}</TableCell>
                <TableCell className="text-muted-foreground">{poem.author || "-"}</TableCell>
                <TableCell>{poem.hint}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {poem.word_options.slice(0, 3).map((opt) => (
                      <Badge key={opt} variant="secondary" className="text-xs">
                        {opt}
                      </Badge>
                    ))}
                    {poem.word_options.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{poem.word_options.length - 3}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {poem.filled_value ? (
                    <Badge className="bg-primary/10 text-primary">
                      <Check className="w-3 h-3 mr-1" />
                      {poem.filled_value}
                    </Badge>
                  ) : (
                    <Badge variant="outline">Available</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    {poem.filled_value && (
                      <Button variant="ghost" size="icon" onClick={() => handleReset(poem.id)} title="Reset">
                        <RotateCcw className="w-4 h-4" />
                      </Button>
                    )}
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(poem)} title="Edit">
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader>
                          <DialogTitle>Edit Poem</DialogTitle>
                          <DialogDescription>Use ___ to mark the blank in the content.</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label htmlFor="edit-title">Title</Label>
                            <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="edit-author">Author (optional)</Label>
                            <Input id="edit-author" value={author} onChange={(e) => setAuthor(e.target.value)} />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="edit-content">Content</Label>
                            <Textarea
                              id="edit-content"
                              value={content}
                              onChange={(e) => setContent(e.target.value)}
                              rows={4}
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="edit-hint">Hint</Label>
                            <Input id="edit-hint" value={hint} onChange={(e) => setHint(e.target.value)} />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="edit-options">Word Options</Label>
                            <Input
                              id="edit-options"
                              value={wordOptions}
                              onChange={(e) => setWordOptions(e.target.value)}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={resetForm}>
                            Cancel
                          </Button>
                          <Button onClick={handleSave} disabled={isLoading}>
                            {isLoading ? "Saving..." : "Save Changes"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(poem.id)} title="Delete">
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {poems.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No poems yet. Add your first poem to get started.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
