"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { getRecentIncidents, Incident } from "@/services/consumer-data"
import { useEffect, useState } from "react"
import { AlertDetailsDialog } from "../alerts/alert-details-dialog"

export function RecentIncidents() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    async function fetchIncidents() {
      const allIncidents = await getRecentIncidents(100) // Fetch all incidents
      setIncidents(allIncidents)
    }
    fetchIncidents()
  }, [])
  
  const handleViewDetails = (incident: Incident) => {
    setSelectedIncident(incident);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedIncident(null);
  };
  
  const handleUpdateIncident = (updatedIncident: Incident) => {
    setIncidents(prevIncidents => 
      prevIncidents.map(inc => 
        inc.id === updatedIncident.id ? updatedIncident : inc
      )
    );
  };

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>All Incidents</CardTitle>
        <CardDescription>A list of all theft alerts in the system.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Consumer</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {incidents.map((incident) => (
              <TableRow key={incident.id}>
                <TableCell className="font-medium">{incident.consumerName}</TableCell>
                <TableCell>{incident.location}</TableCell>
                <TableCell>
                    {incident.status}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onSelect={() => handleViewDetails(incident)}>View Details</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
     <AlertDetailsDialog
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
        incident={selectedIncident}
        onUpdateIncident={handleUpdateIncident}
    />
    </>
  )
}
