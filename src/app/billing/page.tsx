
'use client';

import { useEffect, useState } from 'react';
import { ConsumerDashboardLayout } from '@/components/profile/consumer-layout';
import { Skeleton } from '@/components/ui/skeleton';
import { getBillingHistory, BillingHistoryItem, getConsumerDashboardData } from '@/services/consumer-data';
import { BillingContent } from '@/components/billing/billing-content';
import { BalanceCard } from '@/components/profile/balance-card';
import { useRouter } from 'next/navigation';

export default function BillingPage() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [history, setHistory] = useState<BillingHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState<number | null>(null);
  const router = useRouter();


  const fetchHistoryAndBalance = async () => {
    setLoading(true);
    const historyData = await getBillingHistory();
    const dashboardData = await getConsumerDashboardData();
    setHistory(historyData);
    setBalance(dashboardData.balance);
    setLoading(false);
  };
  
  useEffect(() => {
    const userString = localStorage.getItem('user');
    if (!userString) {
      router.replace('/login');
      return;
    }
     const user = JSON.parse(userString);
    if (user.role !== 'consumer') {
      router.replace('/login');
    } else {
        setIsAuthorized(true);
        fetchHistoryAndBalance();
    }
  }, [router]);

  if (!isAuthorized) {
    return (
        <div className="flex h-screen w-screen items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[250px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
        </div>
    );
  }


  return (
    <ConsumerDashboardLayout>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
                <BalanceCard onPurchaseSuccess={fetchHistoryAndBalance} initialBalance={balance} loading={loading} />
            </div>
            <div className="lg:col-span-2">
                 <BillingContent
                    history={history}
                    loading={loading}
                    onBillAction={fetchHistoryAndBalance}
                />
            </div>
        </div>
    </ConsumerDashboardLayout>
  );
}
