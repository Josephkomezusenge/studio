
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardContent } from '@/components/dashboard/content';
import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const router = useRouter();
  
  useEffect(() => {
    const userString = localStorage.getItem('user');
    if (!userString) {
      router.replace('/login');
      return;
    }
    const user = JSON.parse(userString);
    if(user.role !== 'dispatch'){
        router.replace('/login');
    }
  }, [router]);

  if (typeof window !== 'undefined') {
    const userString = localStorage.getItem('user');
    if (!userString || JSON.parse(userString).role !== 'dispatch') {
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
  }

  return (
    <KwezaPowerDashboard>
      <DashboardContent />
    </KwezaPowerDashboard>
  );
}
