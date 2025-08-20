
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function AdminPage() {
  const router = useRouter();
  
  useEffect(() => {
    const userString = localStorage.getItem('user');
    if (!userString) {
      router.replace('/login');
      return;
    }
    const user = JSON.parse(userString);
    if(user.role !== 'admin'){
        router.replace('/login');
    }
  }, [router]);

  if (typeof window !== 'undefined') {
      const userString = localStorage.getItem('user');
      if (!userString || JSON.parse(userString).role !== 'admin') {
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
      <Card>
        <CardHeader>
            <CardTitle className="text-primary">Admin Dashboard</CardTitle>
            <CardDescription>Welcome to the admin control panel.</CardDescription>
        </CardHeader>
        <CardContent>
            <p>This is the admin page. You can add admin-specific components and functionality here.</p>
        </CardContent>
      </Card>
    </KwezaPowerDashboard>
  );
}
