
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConsumerDashboardLayout } from '@/components/profile/consumer-layout';
import { Skeleton } from '@/components/ui/skeleton';
import { ProfileContent } from '@/components/profile/profile-content';
import type { BillingHistoryItem, ConsumerDashboardData } from '@/services/consumer-data';

export default function ProfilePage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<BillingHistoryItem[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [username, setUsername] = useState('Consumer');

  const fetchData = async () => {
    setLoading(true);
    try {
        const [historyResponse, dashboardResponse] = await Promise.all([
            fetch('/api/billing'),
            fetch('/api/consumer-dashboard')
        ]);
        
        if(historyResponse.ok) {
            const historyData = await historyResponse.json();
            setHistory(historyData);
        }

        if (dashboardResponse.ok) {
            const dashboardData: ConsumerDashboardData = await dashboardResponse.json();
            setBalance(dashboardData.balance);
        }
    } catch(error) {
        console.error("Failed to fetch profile data", error);
    } finally {
        setLoading(false);
    }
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
      setUsername(user.username || 'Consumer');
      fetchData();
    }
  }, [router]);

  if (!isAuthorized || loading) {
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
      <ProfileContent
        username={username}
        initialBalance={balance}
        billingHistory={history}
        onRefreshData={fetchData}
        loading={loading}
      />
    </ConsumerDashboardLayout>
  );
}
