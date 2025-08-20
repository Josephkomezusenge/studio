
"use client"

import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Label } from "recharts";
import { getConsumerDashboardData } from "@/services/consumer-data";
import { Skeleton } from "../ui/skeleton";
import { DateRange } from "react-day-picker";
import { format, eachDayOfInterval, startOfDay } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "../ui/chart";

interface DailyConsumptionChartProps {
    dateRange: DateRange | undefined;
}

const chartConfig = {
  usage: {
    label: "Usage (kWh)",
    color: "hsl(var(--primary))",
  },
}

export function DailyConsumptionChart({ dateRange }: DailyConsumptionChartProps) {
    const [chartData, setChartData] = useState<{ day: string; usage: number }[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            // In a real app, this service would accept the dateRange to fetch filtered data.
            // For this mock, we'll generate random data for the selected range.
            if (dateRange?.from && dateRange?.to) {
                const days = eachDayOfInterval({
                    start: startOfDay(dateRange.from),
                    end: startOfDay(dateRange.to)
                });
                
                const generatedData = days.map(day => ({
                    day: format(day, "MMM d"),
                    usage: parseFloat((Math.random() * (10 - 3) + 3).toFixed(2)) // Random usage between 3 and 10
                }));
                
                setChartData(generatedData);
            }
            setLoading(false);
        }
        loadData();
    }, [dateRange]);

    if (loading) {
        return <Skeleton className="h-[400px] w-full" />;
    }

    if (!chartData || chartData.length === 0) {
        return <div className="text-center p-8">No data available for the selected date range.</div>
    }

    return (
        <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart
                data={chartData}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis>
                    <Label value="Usage (kWh)" angle={-90} position="insideLeft" style={{ textAnchor: 'middle' }} />
                </YAxis>
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="line" />}
                />
                <Legend />
                <Line type="monotone" dataKey="usage" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
        </ChartContainer>
    );
}
