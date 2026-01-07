# CRUD Patterns

Use when users need to create, read, update, or delete things.

## Full Vertical Slice

When adding CRUD for a resource (e.g., "notes"), create these in order:

1. **Migration** - Database table (see `sqlite-patterns`)
2. **Backend** - Models, repository, service, routes (see `fastapi-patterns`)
3. **Frontend** - List page, form component, detail page (see `nextjs-patterns`)

## Example Migration

```python
# database/migrations/001_create_notes.py
"""Create notes table"""

UP = """
CREATE TABLE notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""

DOWN = """
DROP TABLE notes;
"""
```

## Frontend List Page

```tsx
// app/notes/page.tsx
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Pencil, Trash2 } from "lucide-react"

type Note = {
  id: number
  title: string
  content: string | null
  updated_at: string
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)

  const fetchNotes = () => {
    apiClient.get<Note[]>("/api/notes").then(setNotes).finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchNotes()
  }, [])

  const deleteNote = async (id: number) => {
    if (!confirm("Delete this note?")) return
    await apiClient.delete(`/api/notes/${id}`)
    fetchNotes()
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Notes</h1>
        <Link href="/notes/new">
          <Button>New Note</Button>
        </Link>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Updated</TableHead>
            <TableHead className="w-[100px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {notes.map((note) => (
            <TableRow key={note.id}>
              <TableCell>
                <Link href={`/notes/${note.id}`} className="hover:underline">
                  {note.title}
                </Link>
              </TableCell>
              <TableCell>{new Date(note.updated_at).toLocaleDateString()}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Link href={`/notes/${note.id}/edit`}>
                    <Button variant="ghost" size="icon">
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button variant="ghost" size="icon" onClick={() => deleteNote(note.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
```

## Form Component

```tsx
// components/notes/note-form.tsx
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

type NoteFormProps = {
  note?: {
    id: number
    title: string
    content: string | null
  }
}

export function NoteForm({ note }: NoteFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(note?.title || "")
  const [content, setContent] = useState(note?.content || "")
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    if (note) {
      await apiClient.put(`/api/notes/${note.id}`, { title, content })
    } else {
      await apiClient.post("/api/notes", { title, content })
    }

    router.push("/notes")
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Content</Label>
        <Textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={10}
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : note ? "Update" : "Create"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
```

## New/Edit Pages

```tsx
// app/notes/new/page.tsx
import { NoteForm } from "@/components/notes/note-form"

export default function NewNotePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">New Note</h1>
      <NoteForm />
    </div>
  )
}
```

```tsx
// app/notes/[id]/edit/page.tsx
"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { apiClient } from "@/lib/api"
import { NoteForm } from "@/components/notes/note-form"

export default function EditNotePage() {
  const params = useParams()
  const [note, setNote] = useState(null)

  useEffect(() => {
    apiClient.get(`/api/notes/${params.id}`).then(setNote)
  }, [params.id])

  if (!note) return <div>Loading...</div>

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Edit Note</h1>
      <NoteForm note={note} />
    </div>
  )
}
```

## Required shadcn Components

```bash
cd frontend && npx shadcn@latest add table button input textarea label
```

## Backend

For the backend implementation (models, repository, service, routes), see the `fastapi-patterns` skill which has a complete example.
