
"use client"

import { Bar, BarChart, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { getConsumerDashboardData } from "@/services/consumer-data"
import { useEffect, useState } from "react"
import { Skeleton } from "../ui/skeleton";
import { DateRange } from "react-day-picker"

const chartConfig = {
  usage: {
    label: "Usage (kWh)",
    color: "hsl(var(--primary))",
  },
}

interface DailyConsumptionChartProps {
    dateRange?: DateRange;
}

export function DailyConsumptionChart({ dateRange }: DailyConsumptionChartProps) {
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            const data = await getConsumerDashboardData();
            // In a real app, you would filter data based on the dateRange
            setChartData(data.dailyConsumption);
            setLoading(false);
        }
        loadData();
    }, [dateRange]);

    if (loading) {
        return <Skeleton className="h-[350px] w-full" />
    }


  return (
        <ChartContainer config={chartConfig} className="min-h-[350px] w-full">
          <BarChart accessibilityLayer data={chartData}>
            <XAxis
              dataKey="day"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis 
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value} kWh`}
            />
             <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar dataKey="usage" fill="var(--color-usage)" radius={4} />
          </BarChart>
        </ChartContainer>
  )
}
