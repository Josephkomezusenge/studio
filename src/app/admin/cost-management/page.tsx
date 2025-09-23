
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { CostManagement } from '@/components/admin/cost-management';

const translations = {
    en: {
        title: 'Cost Management',
        description: 'Set standard and promotional electricity prices.',
    },
    fr: {
        title: 'Gestion des Coûts',
        description: 'Définissez les prix standard et promotionnels de l\'électricité.',
    },
    rw: {
        title: 'Igenzura ry\'ibiciro',
        description: 'Shyiraho ibiciro bisanzwe n\'iby\'ipromosiyo by\'amashanyarazi.',
    },
};

export default function AdminCostManagementPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [language, setLanguage] = useState<'en' | 'fr' | 'rw'>('en');

  const t = translations[language];
  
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
    <KwezaPowerDashboard onLanguageChange={setLanguage}>
        <div className="flex flex-col gap-6">
            <CostManagement title={t.title} description={t.description} />
        </div>
    </KwezaPowerDashboard>
  );
}
