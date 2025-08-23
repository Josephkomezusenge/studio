
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, UserCog, Wrench, Activity } from 'lucide-react';
import Link from 'next/link';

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
                Admin Overview
            </h1>
            <p className="text-muted-foreground">
                This is the central hub for managing your application. Use the links below or the sidebar to navigate to different management sections.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><UserCog /> Dispatch Management</CardTitle>
                        <CardDescription>Manage all REG dispatch user accounts in the system.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link href="/admin/dispatch">
                            <Button className="w-full">
                                View Dispatch List <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Wrench /> Technician Management</CardTitle>
                        <CardDescription>Manage all field technicians in the system.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link href="/admin/technicians">
                            <Button className="w-full">
                                View Technicians <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Activity /> Activity Feed</CardTitle>
                        <CardDescription>A real-time log of all system activities.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <p className="text-sm text-muted-foreground">The activity feed is available on the main dispatch dashboard or can be integrated here.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    </KwezaPowerDashboard>
  );
}
