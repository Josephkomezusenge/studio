
"use client"

import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, ReferenceLine, Label } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { ConsumerDashboardData } from "@/services/consumer-data"
import { useEffect, useState } from "react"
import { Skeleton } from "../ui/skeleton";
import { DateRange } from "react-day-picker"

const chartConfig = {
  usage: {
    label: "Usage (kWh)",
    color: "hsl(var(--primary))",
  },
}

export function StatisticsChart() {
    const [chartData, setChartData] = useState<{ day: string; usage: number }[]>([]);
    const [avgUsage, setAvgUsage] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            try {
                const response = await fetch('/api/consumer-dashboard');
                if (response.ok) {
                    const data: ConsumerDashboardData = await response.json();
                    setChartData(data.dailyConsumption);
                    setAvgUsage(data.avgDailyUsage);
                }
            } catch(error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    if (loading) {
        return <Skeleton className="h-[400px] w-full" />
    }

  return (
        <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart accessibilityLayer data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis 
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    tickFormatter={(value) => `${value}`}
                >
                    <Label value="Usage (kWh)" angle={-90} position="insideLeft" style={{ textAnchor: 'middle' }} />
                </YAxis>
                 <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="line" />}
                />
                <ReferenceLine y={avgUsage} strokeDasharray="3 3" stroke="hsl(var(--muted-foreground))">
                    <Label value={`Avg: ${avgUsage.toFixed(2)}`} position="insideTopLeft" fill="hsl(var(--muted-foreground))" fontSize={12} />
                </ReferenceLine>
                <Bar dataKey="usage" fill="var(--color-usage)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
        </ChartContainer>
  )
}
