
"use client"

import { useEffect, useState } from "react";
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { getTechnicianPerformance, TechnicianPerformanceData } from "@/services/consumer-data";
import { Skeleton } from "../ui/skeleton";

const chartConfig = {
  resolved: {
    label: "Resolved Cases",
    color: "hsl(var(--primary))",
  },
}

export function TechnicianPerformanceChart() {
    const [chartData, setChartData] = useState<TechnicianPerformanceData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const data = await getTechnicianPerformance();
            setChartData(data);
            setLoading(false);
        }
        fetchData();
    }, []);

    if (loading) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Technician Leaderboard</CardTitle>
                    <CardDescription>Number of cases resolved by each technician.</CardDescription>
                </CardHeader>
                <CardContent>
                   <div className="flex flex-col space-y-4">
                        <Skeleton className="h-[250px] w-full" />
                   </div>
                </CardContent>
            </Card>
        )
    }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Technician Leaderboard</CardTitle>
        <CardDescription>Number of cases resolved by each technician.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
          <BarChart 
            accessibilityLayer 
            data={chartData}
            layout="vertical"
            margin={{ left: 10 }}
            >
            <YAxis
              dataKey="name"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value}
              className="w-2"
            />
            <XAxis 
                dataKey="resolved"
                type="number"
                hide
            />
             <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar dataKey="resolved" fill="var(--color-resolved)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
