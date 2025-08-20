"use client";

import { useEffect, useState } from 'react';
import { getRecentIncidents, Incident } from '@/services/consumer-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '../ui/skeleton';
import { AlertDetailsDialog } from './alert-details-dialog';

export function AlertList() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    async function fetchIncidents() {
      setLoading(true);
      let allIncidents = await getRecentIncidents(20); 
      
      // Update status based on logic
      allIncidents = allIncidents.map(incident => {
        if (incident.status === 'In Progress' && !incident.assignedTechnician) {
          return { ...incident, status: 'Pending' };
        }
        return incident;
      });
      
      setIncidents(allIncidents);
      setLoading(false);
    }
    fetchIncidents();
  }, []);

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

  const filteredIncidents = (status: Incident['status'] | 'All' | 'Technician Assigned' | 'In Progress') => {
    if (status === 'All') return incidents;
    if (status === 'Technician Assigned') return incidents.filter(incident => incident.status.startsWith('Technician Assigned'));
    if (status === 'In Progress') return incidents.filter(incident => (incident.status === 'In Progress' || incident.status.startsWith('Technician Assigned')) && incident.assignedTechnician);
    return incidents.filter(incident => incident.status === status);
  }
  
  const getCount = (status: Incident['status'] | 'All' | 'Technician Assigned' | 'In Progress') => {
    return filteredIncidents(status).length;
  }

  const renderTable = (data: Incident[]) => (
     <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Case ID</TableHead>
          <TableHead>Consumer ID</TableHead>
          <TableHead>Location</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((incident) => (
          <TableRow key={incident.id}>
            <TableCell className="font-medium">{incident.id}</TableCell>
            <TableCell>{incident.consumerId}</TableCell>
            <TableCell>{incident.location}</TableCell>
            <TableCell>{incident.date}</TableCell>
             <TableCell>{incident.status}</TableCell>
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
                  <DropdownMenuItem onSelect={() => handleViewDetails(incident)}>
                    View Details
                  </DropdownMenuItem>
                   <DropdownMenuItem onSelect={() => handleViewDetails(incident)}>
                    Analyze Report
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
  
  const renderSkeleton = () => (
    <div className="space-y-4">
      <Skeleton className="h-10 w-1/4" />
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              {[...Array(5)].map((_, i) => <TableHead key={i}><Skeleton className="h-5 w-full" /></TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                {[...Array(5)].map((_, j) => <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>)}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )

  if(loading) {
    return renderSkeleton();
  }

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>Theft Alerts</CardTitle>
        <CardDescription>A list of all theft alerts in the system.
        </CardDescription>
      </CardHeader>
      <CardContent>
         <Tabs defaultValue="all">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all">All <Badge variant="secondary" className="ml-2">{getCount('All')}</Badge></TabsTrigger>
              <TabsTrigger value="pending">Pending <Badge variant="secondary" className="ml-2">{getCount('Pending')}</Badge></TabsTrigger>
              <TabsTrigger value="in-progress">In Progress <Badge variant="secondary" className="ml-2">{getCount('In Progress')}</Badge></TabsTrigger>
              <TabsTrigger value="assigned">Assigned <Badge variant="secondary" className="ml-2">{getCount('Technician Assigned')}</Badge></TabsTrigger>
              <TabsTrigger value="resolved">Resolved <Badge variant="secondary" className="ml-2">{getCount('Resolved')}</Badge></TabsTrigger>
            </TabsList>
          <TabsContent value="all">
            {renderTable(filteredIncidents('All'))}
          </TabsContent>
          <TabsContent value="pending">
             {renderTable(filteredIncidents('Pending'))}
          </TabsContent>
          <TabsContent value="in-progress">
             {renderTable(filteredIncidents('In Progress'))}
          </TabsContent>
          <TabsContent value="assigned">
             {renderTable(filteredIncidents('Technician Assigned'))}
          </TabsContent>
          <TabsContent value="resolved">
             {renderTable(filteredIncidents('Resolved'))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
    <AlertDetailsDialog
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
        incident={selectedIncident}
        onUpdateIncident={handleUpdateIncident}
    />
    </>
  );
}
