
"use client";

import { RecentNotifications } from "./recent-notifications";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { BalanceCard } from "./balance-card";
import { BillingHistory } from "./billing-history";
import type { BillingHistoryItem } from "@/services/consumer-data";
import { UsageHistory } from "./usage-history";


interface ProfileContentProps {
    username: string;
    initialBalance: number | null;
    billingHistory: BillingHistoryItem[];
    onRefreshData: () => void;
    loading: boolean;
}

export function ProfileContent({ username, initialBalance, billingHistory, onRefreshData, loading }: ProfileContentProps) {
    return (
        <div className="space-y-6">
             <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-primary">
                Welcome, {username}!
            </h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <BalanceCard 
                        onPurchaseSuccess={onRefreshData}
                        initialBalance={initialBalance}
                        loading={loading}
                    />
                    <BillingHistory 
                        history={billingHistory}
                        loading={loading}
                        onBillDeleted={onRefreshData}
                    />
                </div>
                <div className="space-y-6">
                    <RecentNotifications />
                </div>
            </div>
        </div>
    )
}
