# Next.js Patterns

Use when creating or modifying Next.js pages, components, or frontend logic.

## App Router Structure

```
frontend/
  app/
    layout.tsx        # Root layout with header
    page.tsx          # Homepage
    items/
      page.tsx        # List page (/items)
      [id]/
        page.tsx      # Detail page (/items/123)
    api/              # API routes (if needed)
  components/
    ui/               # shadcn components
    items/            # Feature-specific components
      item-card.tsx
      item-form.tsx
  lib/
    api.ts            # API client
    utils.ts          # Utilities (cn helper)
```

## Server vs Client Components

**Server Components** (default) - Use for:
- Data fetching
- Static content
- SEO-important pages

**Client Components** (`"use client"`) - Use for:
- Interactivity (onClick, onChange)
- Browser APIs
- State (useState, useEffect)
- Event handlers

```tsx
// Server component (default)
export default async function ItemsPage() {
  const items = await fetch('http://localhost:8000/api/items').then(r => r.json())
  return <ItemList items={items} />
}

// Client component
"use client"
export function ItemForm() {
  const [name, setName] = useState('')
  return <input value={name} onChange={e => setName(e.target.value)} />
}
```

## Data Fetching

Use the API client from `lib/api.ts`:

```tsx
"use client"
import { apiClient } from "@/lib/api"

// In a client component
const [items, setItems] = useState([])
useEffect(() => {
  apiClient.get("/api/items").then(setItems)
}, [])

// POST request
const createItem = async (data) => {
  const newItem = await apiClient.post("/api/items", data)
  setItems([...items, newItem])
}
```

## Component File Structure

Each component file should:
1. Have imports at top
2. Define types/interfaces
3. Export the component

```tsx
// components/items/item-card.tsx
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

type ItemCardProps = {
  id: number
  name: string
  description: string | null
  price: number
}

export function ItemCard({ id, name, description, price }: ItemCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-zinc-600">{description}</p>
        <p className="text-lg font-semibold">${price}</p>
      </CardContent>
    </Card>
  )
}
```

## Complete Page Example

```tsx
// app/items/page.tsx
"use client"

import { useEffect, useState } from "react"
import { apiClient } from "@/lib/api"
import { ItemCard } from "@/components/items/item-card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

type Item = {
  id: number
  name: string
  description: string | null
  price: number
}

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient
      .get<Item[]>("/api/items")
      .then(setItems)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="text-zinc-500">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Items</h1>
        <Link href="/items/new">
          <Button>Add Item</Button>
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="text-zinc-500">No items yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link key={item.id} href={`/items/${item.id}`}>
              <ItemCard {...item} />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
```

## Adding shadcn Components

```bash
cd frontend && npx shadcn@latest add button card input
```

Then import:
```tsx
import { Button } from "@/components/ui/button"
```
