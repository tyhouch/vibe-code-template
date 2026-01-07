# Dashboard Patterns

Use when creating dashboards, analytics pages, or data visualizations.

## Setup

Install recharts (shadcn has built-in chart components):

```bash
cd frontend && npx shadcn@latest add chart card
```

## Dashboard Layout

```tsx
// app/dashboard/page.tsx
"use client"

import { useEffect, useState } from "react"
import { apiClient } from "@/lib/api"
import { StatCard } from "@/components/dashboard/stat-card"
import { RevenueChart } from "@/components/dashboard/revenue-chart"
import { RecentActivity } from "@/components/dashboard/recent-activity"

type DashboardData = {
  totalUsers: number
  totalRevenue: number
  activeProjects: number
  conversionRate: number
  revenueHistory: { date: string; amount: number }[]
  recentActivity: { id: number; action: string; timestamp: string }[]
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient
      .get<DashboardData>("/api/dashboard")
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="text-zinc-500">Loading dashboard...</div>
  }

  if (!data) {
    return <div className="text-red-500">Failed to load dashboard</div>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Users"
          value={data.totalUsers}
          change="+12%"
          changeType="positive"
        />
        <StatCard
          title="Revenue"
          value={`$${data.totalRevenue.toLocaleString()}`}
          change="+8%"
          changeType="positive"
        />
        <StatCard
          title="Active Projects"
          value={data.activeProjects}
          change="-2"
          changeType="negative"
        />
        <StatCard
          title="Conversion Rate"
          value={`${data.conversionRate}%`}
          change="+1.2%"
          changeType="positive"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <RevenueChart data={data.revenueHistory} />
        <RecentActivity activities={data.recentActivity} />
      </div>
    </div>
  )
}
```

## Stat Card Component

```tsx
// components/dashboard/stat-card.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type StatCardProps = {
  title: string
  value: string | number
  change: string
  changeType: "positive" | "negative" | "neutral"
}

export function StatCard({ title, value, change, changeType }: StatCardProps) {
  const changeColor = {
    positive: "text-green-600",
    negative: "text-red-600",
    neutral: "text-zinc-500"
  }[changeType]

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-zinc-500">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className={`text-xs ${changeColor}`}>{change} from last period</p>
      </CardContent>
    </Card>
  )
}
```

## Chart Component

```tsx
// components/dashboard/revenue-chart.tsx
"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Line, LineChart, XAxis, YAxis, ResponsiveContainer } from "recharts"

type RevenueChartProps = {
  data: { date: string; amount: number }[]
}

export function RevenueChart({ data }: RevenueChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{
            amount: { label: "Revenue", color: "hsl(var(--chart-1))" }
          }}
          className="h-[300px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis dataKey="date" />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="var(--color-amount)"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
```

## Backend Metrics Endpoint

```python
# backend/routes/dashboard.py
from fastapi import APIRouter
from datetime import datetime, timedelta
import random

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("")
async def get_dashboard():
    # Generate sample data (replace with real queries)
    today = datetime.now()
    revenue_history = [
        {
            "date": (today - timedelta(days=i)).strftime("%b %d"),
            "amount": random.randint(1000, 5000)
        }
        for i in range(30, 0, -1)
    ]

    return {
        "totalUsers": 1234,
        "totalRevenue": 45678,
        "activeProjects": 23,
        "conversionRate": 3.2,
        "revenueHistory": revenue_history,
        "recentActivity": [
            {"id": 1, "action": "New user signup", "timestamp": "2 min ago"},
            {"id": 2, "action": "Order completed", "timestamp": "15 min ago"},
            {"id": 3, "action": "Payment received", "timestamp": "1 hour ago"},
        ]
    }
```

## Recent Activity Component

```tsx
// components/dashboard/recent-activity.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type Activity = {
  id: number
  action: string
  timestamp: string
}

type RecentActivityProps = {
  activities: Activity[]
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between border-b pb-2 last:border-0"
            >
              <span className="text-sm">{activity.action}</span>
              <span className="text-xs text-zinc-500">{activity.timestamp}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
```

## Chart Types Available

- **LineChart**: Trends over time
- **BarChart**: Comparisons
- **AreaChart**: Volume over time
- **PieChart**: Proportions
- **RadarChart**: Multi-variable comparison

See shadcn charts documentation for more examples.
