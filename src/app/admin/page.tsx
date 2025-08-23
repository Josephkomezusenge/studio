
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, UserCog, Wrench, Users } from 'lucide-react';
import Link from 'next/link';
import { ActivityFeed } from '@/components/admin/activity-feed';
import { MonthlySignupsChart } from '@/components/analytics/monthly-signups';
import { DispatchManagement } from '@/components/admin/dispatch';
import { TechnicianManagement } from '@/components/admin/technician-management';

export default function AdminPage() {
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
                Admin Dashboard
            </h1>
            <p className="text-muted-foreground">
                This is the central hub for managing your application, users, and system activities.
            </p>
             <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
               <DispatchManagement />
               <TechnicianManagement />
            </div>
             <div className="grid grid-cols-1 gap-6">
               <MonthlySignupsChart />
            </div>
            <div>
                <ActivityFeed />
            </div>
        </div>
    </KwezaPowerDashboard>
  );
}
