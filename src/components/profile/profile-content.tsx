
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BalanceCard } from "./balance-card";
import { DailyConsumptionChart } from "./daily-consumption-chart";
import { UsageStatistics } from "./usage-statistics";
import { RecentNotifications } from "./recent-notifications";

export function ProfileContent() {
    return (
        <div className="space-y-6">
             <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-primary">
                Welcome, Kweza Consumer!
            </h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <BalanceCard />
                    <DailyConsumptionChart />
                </div>
                <div className="space-y-6">
                    <UsageStatistics />
                    <RecentNotifications />
                </div>
            </div>
        </div>
    )
}
