"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, Package, ShieldAlert, Users } from "lucide-react"
import { ConsumptionChart } from "./consumption-chart"
import { RecentIncidents } from "./recent-incidents"
import { TheftMap } from "./theft-map"
import { CalendarDateRangePicker } from "./date-range-picker"
import { useEffect, useState } from "react"
import { getDashboardStats, DashboardStats } from "@/services/consumer-data"
import { Skeleton } from "../ui/skeleton"

function StatCard({ title, value, change, icon, loading }: { title: string, value: string, change: string, icon: React.ReactNode, loading: boolean }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                {icon}
            </CardHeader>
            <CardContent>
                {loading ? (
                    <>
                        <Skeleton className="h-8 w-24 mb-1" />
                        <Skeleton className="h-4 w-32" />
                    </>
                ) : (
                    <>
                        <div className="text-2xl font-bold">{value}</div>
                        <p className="text-xs text-muted-foreground">{change}</p>
                    </>
                )}
            </CardContent>
        </Card>
    )
}

export function DashboardContent() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const data = await getDashboardStats();
            setStats(data);
            setLoading(false);
        }
        fetchData();
    }, []);

    return (
        <>
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                    Dashboard
                </h1>
                <div className="flex items-center space-x-2">
                    <CalendarDateRangePicker />
                    <Button>Download Report</Button>
                </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard 
                    title="Total Consumers"
                    value={stats?.totalConsumers.value.toLocaleString() ?? ''}
                    change={stats?.totalConsumers.change ?? ''}
                    icon={<Users className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
                <StatCard 
                    title="Pending Alerts"
                    value={stats?.pendingAlerts.value.toString() ?? ''}
                    change={stats?.pendingAlerts.change ?? ''}
                    icon={<ShieldAlert className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
                <StatCard 
                    title="Energy Distributed"
                    value={stats?.energyDistributed.value ?? ''}
                    change={stats?.energyDistributed.change ?? ''}
                    icon={<Package className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
                <StatCard 
                    title="Potential Revenue Loss"
                    value={`$${stats?.potentialRevenueLoss.value.toLocaleString() ?? ''}`}
                    change={stats?.potentialRevenueLoss.change ?? ''}
                    icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
                <div className="col-span-1 lg:col-span-4">
                    <TheftMap />
                </div>
                <div className="col-span-1 lg:col-span-3">
                    <RecentIncidents />
                </div>
            </div>
            <ConsumptionChart />
        </>
    )
}
