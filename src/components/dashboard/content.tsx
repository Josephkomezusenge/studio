
"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Banknote, ChevronDown, Package, ShieldAlert, Users } from "lucide-react"
import { ConsumptionChart } from "./consumption-chart"
import { RecentIncidents } from "./recent-incidents"
import { TheftMap } from "./theft-map"
import { CalendarDateRangePicker } from "./date-range-picker"
import { useEffect, useState } from "react"
import { DashboardStats, Incident } from "@/services/consumer-data"
import { Skeleton } from "../ui/skeleton"
import { format } from "date-fns"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu"
import jsPDF from "jspdf"
import "jspdf-autotable"

function StatCard({ title, value, change, icon, loading }: { title: string, value: string, change: string, icon: React.ReactNode, loading: boolean }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                {icon}
            </CardHeader>
            <CardContent>
                {loading ? (
                    <>
                        <Skeleton className="h-8 w-24 mb-1" />
                        <Skeleton className="h-4 w-32" />
                    </>
                ) : (
                    <>
                        <div className="text-2xl font-bold">{value}</div>
                        <p className="text-xs text-muted-foreground">{change}</p>
                    </>
                )}
            </CardContent>
        </Card>
    )
}

export function DashboardContent() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [isDownloading, setIsDownloading] = useState(false);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const response = await fetch('/api/stats');
            const data = await response.json();
            setStats(data);
            setLoading(false);
        }
        fetchData();
    }, []);
    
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

    return (
        <>
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-primary">
                    Dashboard
                </h1>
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
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
                <div className="col-span-1 lg:col-span-4">
                    <TheftMap />
                </div>
                <div className="col-span-1 lg:col-span-3">
                    <RecentIncidents />
                </div>
            </div>
            <ConsumptionChart />
        </>
    )
}
