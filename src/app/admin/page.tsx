
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KwezaPowerDashboard } from '@/components/dashboard/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, UserCog, Wrench, Users, ShieldAlert, Package, Banknote, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { ActivityFeed } from '@/components/admin/activity-feed';
import { MonthlySignupsChart } from '@/components/analytics/monthly-signups';
import type { DashboardStats, Incident } from '@/services/consumer-data';
import { StatCard } from '@/components/admin/stat-card';
import { CalendarDateRangePicker } from '@/components/dashboard/date-range-picker';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { format } from 'date-fns';

export default function AdminPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    async function fetchData() {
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
        
        setLoading(true);
        const response = await fetch('/api/stats');
        const data = await response.json();
        setStats(data);
        setLoading(false);
    }
    fetchData();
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
             <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-primary">
                        Admin Dashboard
                    </h1>
                    <p className="text-muted-foreground">
                        This is the central hub for managing your application, users, and system activities.
                    </p>
                </div>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard 
                    title="Total Consumers"
                    value={stats?.totalConsumers.value.toLocaleString() ?? ''}
                    change={stats?.totalConsumers.change ?? ''}
                    icon={<Users className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
                <StatCard 
                    title="Theft Alerts"
                    value={stats?.theftAlerts.value.toString() ?? ''}
                    change={stats?.theftAlerts.change ?? ''}
                    icon={<ShieldAlert className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
                <StatCard 
                    title="Energy Distributed"
                    value={stats?.energyDistributed.value ?? ''}
                    change={stats?.energyDistributed.change ?? ''}
                    icon={<Package className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
                <StatCard 
                    title="Potential Revenue Loss"
                    value={`RWF ${stats?.potentialRevenueLoss.value.toLocaleString() ?? ''}`}
                    change={stats?.potentialRevenueLoss.change ?? ''}
                    icon={<Banknote className="h-4 w-4 text-muted-foreground" />}
                    loading={loading}
                />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><UserCog /> Dispatch Users</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <CardDescription>Manage REG dispatch accounts, view their activity, and update their permissions.</CardDescription>
                        <Button asChild className="mt-4">
                            <Link href="/admin/dispatch">
                                Manage Dispatchers <ArrowRight className="ml-2 h-4 w-4"/>
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Wrench /> Field Technicians</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <CardDescription>Add, edit, or remove field technicians from the system and assign their specializations.</CardDescription>
                        <Button asChild className="mt-4">
                            <Link href="/admin/technicians">
                                Manage Technicians <ArrowRight className="ml-2 h-4 w-4"/>
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Users /> All Consumers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <CardDescription>View a list of all registered consumers, inspect their details, and manage their accounts.</CardDescription>
                        <Button asChild className="mt-4">
                            <Link href="/consumers">
                                View Consumers <ArrowRight className="ml-2 h-4 w-4"/>
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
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
