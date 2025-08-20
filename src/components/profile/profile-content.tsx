

"use client";

import { UsageStatistics } from "./usage-statistics";
import { RecentNotifications } from "./recent-notifications";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { DailyConsumptionChart } from "./daily-consumption-chart";
import { BalanceCard } from "./balance-card";
import { BillingHistory } from "./billing-history";
import { BillingHistoryItem } from "@/services/consumer-data";

interface ProfileContentProps {
    initialBalance: number | null;
    billingHistory: BillingHistoryItem[];
    onRefreshData: () => void;
    loading: boolean;
}

export function ProfileContent({ initialBalance, billingHistory, onRefreshData, loading }: ProfileContentProps) {
    return (
        <div className="space-y-6">
             <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-primary">
                Welcome, Kweza Consumer!
            </h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <BalanceCard 
                        onPurchaseSuccess={onRefreshData}
                        initialBalance={initialBalance}
                        loading={loading}
                    />
                    <Card>
                        <CardHeader>
                            <CardTitle>Daily Consumption</CardTitle>
                            <CardDescription>Your electricity usage over the last 7 days.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <DailyConsumptionChart />
                        </CardContent>
                    </Card>
                    <BillingHistory 
                        history={billingHistory}
                        loading={loading}
                        onBillDeleted={onRefreshData}
                    />
                </div>
                <div className="space-y-6">
                    <UsageStatistics />
                    <RecentNotifications />
                </div>
            </div>
        </div>
    )
}
