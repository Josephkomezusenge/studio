
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Clock, Zap } from "lucide-react";
import { getConsumerDashboardData } from "@/services/consumer-data";
import { Skeleton } from "../ui/skeleton";

export function UsageStatistics() {
    const [stats, setStats] = useState({ avgDailyUsage: 0, estimatedDaysRemaining: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            const data = await getConsumerDashboardData();
            setStats({
                avgDailyUsage: data.avgDailyUsage,
                estimatedDaysRemaining: data.estimatedDaysRemaining,
            });
            setLoading(false);
        }
        loadData();
    }, []);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Usage Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center">
                    <TrendingUp className="h-6 w-6 mr-4 text-primary" />
                    <div>
                        <p className="text-sm text-muted-foreground">Average Daily Usage</p>
                        {loading ? <Skeleton className="h-6 w-16 mt-1" /> : <p className="text-lg font-bold">{stats.avgDailyUsage.toFixed(2)} kWh</p>}
                    </div>
                </div>
                <div className="flex items-center">
                    <Clock className="h-6 w-6 mr-4 text-primary" />
                    <div>
                        <p className="text-sm text-muted-foreground">Estimated Days Remaining</p>
                        {loading ? <Skeleton className="h-6 w-16 mt-1" /> : <p className="text-lg font-bold">{stats.estimatedDaysRemaining.toFixed(1)} days</p>}
                    </div>
                </div>
                 <div className="flex items-center">
                    <Zap className="h-6 w-6 mr-4 text-primary" />
                    <div>
                        <p className="text-sm text-muted-foreground">Meter ID</p>
                        {loading ? <Skeleton className="h-6 w-24 mt-1" /> : <p className="text-lg font-bold">CON-001</p>}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
