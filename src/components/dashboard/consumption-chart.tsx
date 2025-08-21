"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useEffect, useState } from "react"
import { getMonthlyConsumptionData, MonthlyConsumptionData } from "@/services/consumer-data"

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

export function ConsumptionChart() {
  const [data, setData] = useState<MonthlyConsumptionData[]>([])
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const monthlyData = await getMonthlyConsumptionData();
      setData(monthlyData);
      setLoading(false);
    }
    fetchData();
  }, [])
  
  if (loading) {
    return (
       <Card>
        <CardHeader>
          <CardTitle>Consumption Overview</CardTitle>
          <CardDescription>Breakdown of energy consumption by location.</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
            <div className="h-[350px] w-full flex items-center justify-center">
                Loading chart data...
            </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Consumption Overview</CardTitle>
        <CardDescription>Breakdown of energy consumption by location.</CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ChartContainer config={chartConfig} className="min-h-[350px] w-full">
          <BarChart data={data}>
            <XAxis
              dataKey="location"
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
              label={{ value: "Consumption (kWh)", angle: -90, position: 'insideLeft' }}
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
