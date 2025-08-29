
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { TechnicianDashboardLayout } from '@/components/technician/layout';
import { AssignedIncidents } from '@/components/technician/assigned-incidents';

export default function TechnicianPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [username, setUsername] = useState('');
  const [language, setLanguage] = useState<'en' | 'fr' | 'rw'>('en');
  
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
    <TechnicianDashboardLayout onLanguageChange={setLanguage}>
        <div className="flex flex-col gap-6">
            <AssignedIncidents technicianName={username} language={language} />
        </div>
    </TechnicianDashboardLayout>
  );
}
