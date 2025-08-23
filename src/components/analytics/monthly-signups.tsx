
"use client"

import { useEffect, useState } from "react";
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { getConsumers, Consumer } from "@/services/consumer-data";
import { Skeleton } from "../ui/skeleton";
import { format, startOfMonth, subMonths } from 'date-fns';

const chartConfig = {
  count: {
    label: "New Consumers",
    color: "hsl(var(--primary))",
  },
}

interface MonthlySignupsChartProps {
    title: string;
    description: string;
}

export function MonthlySignupsChart({ title, description }: MonthlySignupsChartProps) {
    const [chartData, setChartData] = useState<{ month: string; count: number }[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const consumers = await getConsumers();
            
            const signupsByMonth: Record<string, number> = {};

            consumers.forEach(consumer => {
                if (consumer.createdAt) {
                    const month = format(startOfMonth(consumer.createdAt), 'yyyy-MM');
                    signupsByMonth[month] = (signupsByMonth[month] || 0) + 1;
                }
            });

            // Ensure we have data for the last 6 months, even if it's zero
            const last6Months = Array.from({ length: 6 }).map((_, i) => {
                return format(startOfMonth(subMonths(new Date(), i)), 'yyyy-MM');
            }).reverse();

            const data = last6Months.map(month => ({
                month: format(new Date(month), 'MMM yyyy'),
                count: signupsByMonth[month] || 0
            }));

            setChartData(data);
            setLoading(false);
        }
        fetchData();
    }, []);

    if (loading) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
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
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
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
                allowDecimals={false}
            />
             <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar dataKey="count" fill="var(--color-count)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
