
'use client';

import { useRouter } from 'next/navigation';
import { ConsumerDashboardLayout } from '@/components/profile/consumer-layout';
import { Skeleton } from '@/components/ui/skeleton';
import { UsageHistory } from '@/components/profile/usage-history';

export default function UsagePage() {
  const router = useRouter();
  
    if (typeof window !== 'undefined') {
        const userString = localStorage.getItem('user');
        if (!userString) {
            router.replace('/login');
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
        const user = JSON.parse(userString);
        if(user.role !== 'consumer'){
            router.replace('/login');
        }
    }


  return (
    <ConsumerDashboardLayout>
        <UsageHistory />
    </ConsumerDashboardLayout>
  );
}
