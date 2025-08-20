
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ConsumerDashboardLayout } from '@/components/profile/consumer-layout';
import { Skeleton } from '@/components/ui/skeleton';
import { BillingHistory } from '@/components/profile/billing-history';
import { BalanceCard } from '@/components/profile/balance-card';
import { getBillingHistory, BillingHistoryItem } from '@/services/consumer-data';


export default function BillingPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [history, setHistory] = useState<BillingHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    setLoading(true);
    const data = await getBillingHistory();
    setHistory(data);
    setLoading(false);
  };
  
  useEffect(() => {
    const userString = localStorage.getItem('user');
    if (!userString) {
      router.replace('/login');
    } else {
        const user = JSON.parse(userString);
        if (user.role !== 'consumer') {
          router.replace('/login');
        } else {
          setIsAuthorized(true);
          fetchHistory();
        }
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
                <BalanceCard onPurchaseSuccess={fetchHistory} />
            </div>
            <div className="lg:col-span-2">
                <BillingHistory 
                    history={history} 
                    loading={loading}
                    onBillDeleted={fetchHistory}
                />
            </div>
        </div>
    </ConsumerDashboardLayout>
  );
}
