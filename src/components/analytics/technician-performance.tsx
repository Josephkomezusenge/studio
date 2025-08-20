
"use client"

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

const performanceData = [
  { name: "John K.", assigned: 25, resolved: 22, avgTime: "2.5 days", overdue: 1 },
  { name: "Mary N.", assigned: 30, resolved: 28, avgTime: "1.8 days", overdue: 0 },
  { name: "Peter M.", assigned: 22, resolved: 19, avgTime: "3.1 days", overdue: 3 },
  { name: "Sarah W.", assigned: 15, resolved: 15, avgTime: "1.2 days", overdue: 0 },
]

export function TechnicianPerformance() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Technician Performance</CardTitle>
        <CardDescription>
          Overview of technician assignments and resolution metrics.
        </CardDescription>
      </CardHeader>
      <CardContent>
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
      </CardContent>
    </Card>
  )
}
