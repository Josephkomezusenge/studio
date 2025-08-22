
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TrendingUp, Clock, Zap, Sigma, ArrowDown, ArrowUp, Minus, MapPin, User, ShieldCheck } from "lucide-react";
import type { ConsumerDashboardData } from "@/services/consumer-data";
import { Skeleton } from "../ui/skeleton";

export function UsageStatistics() {
    const [stats, setStats] = useState({ 
        avgDailyUsage: 0, 
        estimatedDaysRemaining: 0,
        minUsage: 0,
        maxUsage: 0,
        totalUsage: 0
    });
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        async function loadData() {
            setLoading(true);
            try {
                const response = await fetch('/api/consumer-dashboard');
                if (response.ok) {
                    const data: ConsumerDashboardData = await response.json();
                    const usageData = data.dailyConsumption.map(d => d.usage);
                    setStats({
                        avgDailyUsage: data.avgDailyUsage,
                        estimatedDaysRemaining: data.estimatedDaysRemaining,
                        minUsage: Math.min(...usageData),
                        maxUsage: Math.max(...usageData),
                        totalUsage: usageData.reduce((sum, val) => sum + val, 0)
                    });
                }
            } catch (error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    const statItems = [
        {
            icon: <TrendingUp className="h-6 w-6 text-primary" />,
            label: "Average Daily Usage",
            value: `${stats.avgDailyUsage.toFixed(2)} kWh`,
            description: "Mean consumption over the period"
        },
        {
            icon: <ArrowUp className="h-6 w-6 text-destructive" />,
            label: "Maximum Daily Usage",
            value: `${stats.maxUsage.toFixed(2)} kWh`,
            description: "Highest consumption in a single day"
        },
        {
            icon: <ArrowDown className="h-6 w-6 text-green-500" />,
            label: "Minimum Daily Usage",
            value: `${stats.minUsage.toFixed(2)} kWh`,
            description: "Lowest consumption in a single day"
        },
        {
            icon: <Sigma className="h-6 w-6 text-primary" />,
            label: "Total Weekly Usage",
            value: `${stats.totalUsage.toFixed(2)} kWh`,
            description: "Sum of consumption for the week"
        },
    ];

    return (
        <Card>
            <CardHeader>
                <CardTitle>Usage Metrics</CardTitle>
                <CardDescription>An overview of your key usage metrics from the last 7 days.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {loading ? (
                    [...Array(4)].map((_, i) => (
                        <div key={i} className="flex items-center gap-4">
                           <Skeleton className="h-8 w-8 rounded-full" />
                           <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                           </div>
                        </div>
                    ))
                ) : (
                   <>
                    {statItems.map(item => (
                        <div key={item.label} className="flex items-center gap-4">
                            {item.icon}
                            <div>
                                <p className="font-semibold">{item.label}</p>
                                <p className="text-xl font-bold">{item.value}</p>
                            </div>
                        </div>
                    ))}
                   </>
                )}
            </CardContent>
        </Card>
    );
}
