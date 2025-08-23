
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { TechnicianManagement } from '@/components/admin/technician-management';

export default function AdminTechniciansPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  
  useEffect(() => {
    const userString = localStorage.getItem('user');
    if (!userString) {
      router.replace('/login');
      return;
    }
    const user = JSON.parse(userString);
    if(user.role !== 'admin'){
        router.replace('/login');
    } else {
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
    <KwezaPowerDashboard>
        <div className="flex flex-col gap-6">
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-primary">
                Manage Field Technicians
            </h1>
            <TechnicianManagement />
        </div>
    </KwezaPowerDashboard>
  );
}
