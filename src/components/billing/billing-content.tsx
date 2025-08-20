
"use client";

import { BillingHistory } from "@/components/profile/billing-history";
import { BillingHistoryItem } from "@/services/consumer-data";

interface BillingContentProps {
    history: BillingHistoryItem[];
    loading: boolean;
    onBillAction: () => void;
}

export function BillingContent({ history, loading, onBillAction }: BillingContentProps) {
    return (
        <div className="space-y-6">
             <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-primary">
                Buy Token & View History
            </h1>
            <BillingHistory 
                history={history} 
                loading={loading}
                onBillDeleted={onBillAction}
            />
        </div>
    )
}
