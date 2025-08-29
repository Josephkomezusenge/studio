
"use client"

import { useEffect, useState } from "react";
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { getTechnicianPerformance, TechnicianPerformanceData } from "@/services/consumer-data";
import { Skeleton } from "../ui/skeleton";

const chartConfig = {
  kpi: {
    label: "KPI (%)",
    color: "hsl(var(--primary))",
  },
}

interface TechnicianPerformanceChartProps {
    technicianName?: string;
}

export function TechnicianPerformanceChart({ technicianName }: TechnicianPerformanceChartProps) {
    const [chartData, setChartData] = useState<TechnicianPerformanceData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const data = await getTechnicianPerformance();
            if (technicianName) {
                setChartData(data.filter(d => d.name === technicianName));
            } else {
                setChartData(data);
            }
            setLoading(false);
        }
        fetchData();
    }, [technicianName]);

    if (loading) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Technician Leaderboard</CardTitle>
                    <CardDescription>KPI based on resolved and overdue cases.</CardDescription>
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
        <CardTitle>{technicianName ? "My Performance" : "Technician Leaderboard"}</CardTitle>
        <CardDescription>KPI based on resolved and overdue cases.</CardDescription>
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
                dataKey="kpi"
                type="number"
                hide
            />
             <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar dataKey="kpi" fill="var(--color-kpi)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
