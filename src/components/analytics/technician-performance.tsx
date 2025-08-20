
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
              <TableHead>Assigned Cases</TableHead>
              <TableHead>Resolved Cases</TableHead>
              <TableHead>Avg. Resolution Time</TableHead>
              <TableHead>Overdue Cases</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(3)].map((_, i) => (
                <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Technician</TableHead>
                  <TableHead>Assigned Cases</TableHead>
                  <TableHead>Resolved Cases</TableHead>
                  <TableHead>Avg. Resolution Time</TableHead>
                  <TableHead>Overdue Cases</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {performanceData.map((tech) => (
                  <TableRow key={tech.name}>
                    <TableCell className="font-medium">{tech.name}</TableCell>
                    <TableCell>{tech.assigned}</TableCell>
                    <TableCell>{tech.resolved}</TableCell>
                    <TableCell>{tech.avgTime}</TableCell>
                    <TableCell>{tech.overdue}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
        )}
      </CardContent>
    </Card>
  )
}
