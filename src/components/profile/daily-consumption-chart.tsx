
"use client"

import { Bar, BarChart, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { getConsumerDashboardData } from "@/services/consumer-data"
import { useEffect, useState } from "react"
import { Skeleton } from "../ui/skeleton";

const chartConfig = {
  usage: {
    label: "Usage (kWh)",
    color: "hsl(var(--primary))",
  },
}

export function DailyConsumptionChart() {
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            const data = await getConsumerDashboardData();
            setChartData(data.dailyConsumption);
            setLoading(false);
        }
        loadData();
    }, []);

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Daily Consumption</CardTitle>
                    <CardDescription>Your electricity usage for the last 7 days.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-[250px] w-full" />
                </CardContent>
            </Card>
        )
    }


  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Consumption</CardTitle>
        <CardDescription>Your electricity usage for the last 7 days.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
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
      </CardContent>
    </Card>
  )
}
