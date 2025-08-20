
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConsumerDashboardLayout } from '@/components/profile/consumer-layout';
import { Skeleton } from '@/components/ui/skeleton';
import { ProfileContent } from '@/components/profile/profile-content';


export default function ProfilePage() {
  const router = useRouter();
  
  useEffect(() => {
    const userString = localStorage.getItem('user');
    if (!userString) {
      router.replace('/login');
      return;
    }
  }, [router]);

  if (typeof window !== 'undefined') {
      const userString = localStorage.getItem('user');
      if (!userString) {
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
    <ConsumerDashboardLayout>
        <ProfileContent />
    </ConsumerDashboardLayout>
  );
}
