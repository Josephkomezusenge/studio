
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConsumerDashboardLayout } from '@/components/profile/consumer-layout';
import { Skeleton } from '@/components/ui/skeleton';
import { SettingsContent } from '@/components/profile/settings-content';

export default function SettingsPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  
  useEffect(() => {
      const userString = localStorage.getItem('user');
      if (!userString) {
          router.replace('/login');
          return;
      }
      const user = JSON.parse(userString);
      if(user.role !== 'consumer'){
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
    <ConsumerDashboardLayout>
        <SettingsContent />
    </ConsumerDashboardLayout>
  );
}
