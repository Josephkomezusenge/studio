
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { TechnicianDashboardLayout } from '@/components/technician/layout';
import { TechnicianPerformance } from '@/components/analytics/technician-performance';
import { TechnicianPerformanceChart } from '@/components/analytics/technician-performance-chart';

export default function TechnicianStatisticsPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [username, setUsername] = useState('');
  
  useEffect(() => {
    const userString = localStorage.getItem('user');
    if (!userString) {
      router.replace('/login');
      return;
    }
    const user = JSON.parse(userString);
    if(user.role !== 'technician'){
        router.replace('/login');
    } else {
        setUsername(user.username);
        setIsAuthorized(true);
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
    <TechnicianDashboardLayout>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <TechnicianPerformance technicianName={username} />
            <TechnicianPerformanceChart technicianName={username} />
        </div>
    </TechnicianDashboardLayout>
  );
}
