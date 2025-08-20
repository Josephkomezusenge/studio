
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TrendingUp, Clock, Zap, Sigma, ArrowDown, ArrowUp, Minus, MapPin, User, ShieldCheck } from "lucide-react";
import { getConsumerDashboardData, getConsumerByName, Consumer } from "@/services/consumer-data";
import { Skeleton } from "../ui/skeleton";
import { Badge } from "../ui/badge";

export function UsageStatistics() {
    const [stats, setStats] = useState({ 
        avgDailyUsage: 0, 
        estimatedDaysRemaining: 0,
        minUsage: 0,
        maxUsage: 0,
        totalUsage: 0
    });
    const [loading, setLoading] = useState(true);
    const [consumer, setConsumer] = useState<Consumer | null>(null);
    const [userSession, setUserSession] = useState({ name: '', meterId: '', location: ''});

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            const userString = localStorage.getItem('user');
            let sessionData = { name: '', meterId: '', location: ''};
            if(userString) {
                const user = JSON.parse(userString);
                sessionData = { name: user.username, meterId: user.meterId, location: user.location };
                setUserSession(sessionData);

                const consumerData = await getConsumerByName(user.username);
                setConsumer(consumerData || null);
            }
            const data = await getConsumerDashboardData();
            const usageData = data.dailyConsumption.map(d => d.usage);
            setStats({
                avgDailyUsage: data.avgDailyUsage,
                estimatedDaysRemaining: data.estimatedDaysRemaining,
                minUsage: Math.min(...usageData),
                maxUsage: Math.max(...usageData),
                totalUsage: usageData.reduce((sum, val) => sum + val, 0)
            });
            setLoading(false);
        }
        loadData();
    }, []);
    
    const getStatusBadgeVariant = (status: 'Active' | 'Inactive' | 'Alert' | undefined): 'default' | 'secondary' | 'destructive' => {
        if (!status) return 'secondary';
        switch (status) {
        case 'Active':
            return 'default';
        case 'Inactive':
            return 'secondary';
        case 'Alert':
            return 'destructive';
        default:
            return 'secondary';
        }
    }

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

    const accountItems = [
         {
            icon: <User className="h-6 w-6 text-primary" />,
            label: "Full Name",
            value: consumer?.name || userSession.name,
        },
         {
            icon: <Zap className="h-6 w-6 text-primary" />,
            label: "Meter ID",
            value: consumer?.id || userSession.meterId,
        },
         {
            icon: <MapPin className="h-6 w-6 text-primary" />,
            label: "Location",
            value: consumer?.location || userSession.location,
        },
        {
            icon: <ShieldCheck className="h-6 w-6 text-primary" />,
            label: "Account Status",
            value: consumer?.status ? <Badge variant={getStatusBadgeVariant(consumer.status)}>{consumer.status}</Badge> : <Badge variant="default">Active</Badge>
        }
    ]

    return (
        <Card>
            <CardHeader>
                <CardTitle>Key Account Information</CardTitle>
                <CardDescription>An overview of your account and usage metrics.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {loading ? (
                    [...Array(8)].map((_, i) => (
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
                    {accountItems.map(item => (
                        <div key={item.label} className="flex items-center gap-4">
                            {item.icon}
                            <div>
                                <p className="font-semibold">{item.label}</p>
                                <div className="text-xl font-bold">{item.value}</div>
                            </div>
                        </div>
                    ))}
                    <hr/>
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
