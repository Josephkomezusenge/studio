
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
  const [isDownloading, setIsDownloading] = useState(false);
  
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

  const handleDownloadReport = async (formatType: 'csv' | 'pdf') => {
    setIsDownloading(true);
    const response = await fetch('/api/incidents?limit=1000');
    const incidents: Incident[] = await response.json();

    const headers = [
        "Case ID",
        "Consumer Name",
        "Meter ID",
        "Location",
        "Date Reported",
        "Status",
        "Assigned Technician",
        "Assignment Date",
        "Resolution Deadline",
        "Resolution Date",
        "Report"
    ];
    
    const rows = incidents.map(incident => [
        incident.id,
        incident.consumerName || '',
        incident.meterId,
        incident.location,
        incident.date,
        incident.status,
        incident.assignedTechnician || 'N/A',
        incident.assignmentDate ? format(new Date(incident.assignmentDate), 'PPpp') : 'N/A',
        incident.resolutionDeadline ? format(new Date(incident.resolutionDeadline), 'PPpp') : 'N/A',
        incident.resolutionDate ? format(new Date(incident.resolutionDate), 'PPpp') : 'N/A',
        // Clean up the report string for CSV and PDF
        incident.report.replace(/"/g, '""').replace(/\n/g, ' ')
    ]);
    
    const fileName = `KwezaPower_Incidents_Report_${new Date().toISOString().split('T')[0]}`;

    if (formatType === 'csv') {
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(field => `"${field}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `${fileName}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } else if (formatType === 'pdf') {
        const doc = new jsPDF({ orientation: "landscape" });
        
        doc.text("Kweza Power Incidents Report", 14, 16);
        
        (doc as any).autoTable({
            head: [headers],
            body: rows,
            startY: 20,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [22, 163, 74] },
            margin: { top: 10 }
        });

        doc.save(`${fileName}.pdf`);
    }
    
    setIsDownloading(false);
  };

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
                <div className="flex items-center space-x-2">
                    <CalendarDateRangePicker />
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button disabled={isDownloading}>
                                {isDownloading ? 'Downloading...' : 'Download Report'}
                                <ChevronDown className="ml-2 h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem onSelect={() => handleDownloadReport('csv')}>
                                Download as CSV
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => handleDownloadReport('pdf')}>
                                Download as PDF
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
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
