
"use client";

import { BalanceCard } from "./balance-card";
import { UsageStatistics } from "./usage-statistics";
import { RecentNotifications } from "./recent-notifications";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { DailyConsumptionChart } from "./daily-consumption-chart";

export function ProfileContent() {
    return (
        <div className="space-y-6">
             <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-primary">
                Welcome, Kweza Consumer!
            </h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <BalanceCard onPurchaseSuccess={() => {
                        // In a real app, you might use a more robust state management solution
                        // to trigger a refresh across different pages.
                        // For now, the user will see the updated history when they navigate to the billing page.
                    }} />
                   <Card>
                        <CardHeader>
                            <CardTitle>Daily Consumption</CardTitle>
                            <CardDescription>Your electricity usage over the last 7 days.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <DailyConsumptionChart />
                        </CardContent>
                    </Card>
                </div>
                <div className="space-y-6">
                    <UsageStatistics />
                    <RecentNotifications />
                </div>
            </div>
        </div>
    )
}
