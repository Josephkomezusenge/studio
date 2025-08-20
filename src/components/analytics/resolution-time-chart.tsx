
"use client"

import { Bar, BarChart, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const chartData = [
  { month: "January", hours: 186 },
  { month: "February", hours: 305 },
  { month: "March", hours: 237 },
  { month: "April", hours: 173 },
  { month: "May", hours: 209 },
  { month: "June", hours: 214 },
]

const chartConfig = {
  hours: {
    label: "Hours",
    color: "hsl(var(--primary))",
  },
}

export function ResolutionTimeChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Resolution Time</CardTitle>
        <CardDescription>Average time to resolve incidents (in hours)</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
          <BarChart accessibilityLayer data={chartData}>
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <YAxis 
                tickLine={false}
                axisLine={false}
            />
             <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar dataKey="hours" fill="var(--color-hours)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
