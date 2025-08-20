"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useEffect, useState } from "react"

const chartConfig = {
  total: {
    label: "Total Consumption",
    color: "hsl(var(--primary))",
  },
  theft: {
    label: "Theft Related Loss",
    color: "hsl(var(--destructive))",
  },
}

const initialData = [
  { month: "Jan", total: 0, theft: 0 },
  { month: "Feb", total: 0, theft: 0 },
  { month: "Mar", total: 0, theft: 0 },
  { month: "Apr", total: 0, theft: 0 },
  { month: "May", total: 0, theft: 0 },
  { month: "Jun", total: 0, theft: 0 },
  { month: "Jul", total: 0, theft: 0 },
  { month: "Aug", total: 0, theft: 0 },
  { month: "Sep", total: 0, theft: 0 },
  { month: "Oct", total: 0, theft: 0 },
  { month: "Nov", total: 0, theft: 0 },
  { month: "Dec", total: 0, theft: 0 },
]

export function ConsumptionChart() {
  const [data, setData] = useState(initialData)

  useEffect(() => {
    setData([
      { month: "Jan", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Feb", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Mar", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Apr", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "May", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Jun", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Jul", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Aug", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Sep", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Oct", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Nov", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Dec", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
    ])
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Consumption Overview</CardTitle>
      </CardHeader>
      <CardContent className="pl-2">
        <ChartContainer config={chartConfig} className="min-h-[350px] w-full">
          <BarChart data={data}>
            <XAxis
              dataKey="month"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value / 1000}k`}
            />
            <ChartTooltip
              content={<ChartTooltipContent />}
              cursor={{ fill: 'hsl(var(--muted))' }}
            />
            <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Total Consumption" />
            <Bar dataKey="theft" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} name="Theft Related Loss" />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
