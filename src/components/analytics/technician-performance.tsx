
"use client"

import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getTechnicianPerformance, TechnicianPerformanceData } from '@/services/consumer-data';
import { Skeleton } from '../ui/skeleton';
import { Progress } from '../ui/progress';


export function TechnicianPerformance() {
  const [performanceData, setPerformanceData] = useState<TechnicianPerformanceData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
        setLoading(true);
        const data = await getTechnicianPerformance();
        setPerformanceData(data);
        setLoading(false);
    }
    fetchData();
  }, []);
  
  const renderSkeleton = () => (
      <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Technician</TableHead>
              <TableHead className="text-right">Assigned</TableHead>
              <TableHead className="text-right">Resolved</TableHead>
              <TableHead>Avg. Resolution Time</TableHead>
              <TableHead className="text-right">Overdue</TableHead>
              <TableHead className="text-right">KPI</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(3)].map((_, i) => (
                <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24 ml-auto" /></TableCell>
                </TableRow>
            ))}
          </TableBody>
      </Table>
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Technician Performance</CardTitle>
        <CardDescription>
          Overview of technician assignments and resolution metrics.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? renderSkeleton() : (
            <Table style={{ minWidth: '650px' }}>
              <TableHeader>
                <TableRow>
                  <TableHead>Technician</TableHead>
                  <TableHead className="text-right">Assigned</TableHead>
                  <TableHead className="text-right">Resolved</TableHead>
                  <TableHead>Avg. Resolution Time</TableHead>
                  <TableHead className="text-right">Overdue</TableHead>
                  <TableHead className="text-right">KPI</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {performanceData.map((tech) => (
                  <TableRow key={tech.name}>
                    <TableCell className="font-medium">{tech.name}</TableCell>
                    <TableCell className="text-right">{tech.assigned}</TableCell>
                    <TableCell className="text-right">{tech.resolved}</TableCell>
                    <TableCell>{tech.avgTime}</TableCell>
                    <TableCell className="text-right">{tech.overdue}</TableCell>
                    <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                            <span>{tech.kpi.toFixed(0)}%</span>
                            <Progress value={tech.kpi} className="w-24 h-2" />
                        </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
        )}
      </CardContent>
    </Card>
  )
}
