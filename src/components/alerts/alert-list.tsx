"use client";

import { useEffect, useState } from 'react';
import { getRecentIncidents, Incident } from '@/services/consumer-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '../ui/skeleton';
import { AlertDetailsDialog } from './alert-details-dialog';
import { useToast } from '@/hooks/use-toast';

export function AlertList() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchIncidents() {
      setLoading(true);
      let allIncidents = await getRecentIncidents(20); 
      const now = new Date();
      
      allIncidents = allIncidents.map(incident => {
        // Automatically move overdue incidents to "To be rechecked"
        if (incident.resolutionDeadline && now > new Date(incident.resolutionDeadline) && incident.status !== 'Resolved') {
          return { ...incident, status: 'To be rechecked' };
        }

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

  const filteredIncidents = (status: 'All' | 'Pending' | 'In Progress' | 'Resolved' | 'To be rechecked') => {
    if (status === 'All') return incidents;
    if (status === 'Resolved') return incidents.filter(incident => incident.status === 'Resolved');
    if (status === 'In Progress') return incidents.filter(incident => (incident.status === 'In Progress' || incident.status.startsWith('Technician Assigned')) && incident.status !== 'Resolved');
    if (status === 'To be rechecked') return incidents.filter(incident => incident.status === 'To be rechecked');
    return incidents.filter(incident => incident.status === status);
  }
  
  const getCount = (status: 'All' | 'Pending' | 'In Progress' | 'Resolved' | 'To be rechecked') => {
    return filteredIncidents(status).length;
  }

  const isOverdue = (incident: Incident) => {
      return incident.resolutionDeadline && new Date() > new Date(incident.resolutionDeadline) && incident.status !== 'Resolved';
  }

  const renderIncidentCards = (data: Incident[]) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {data.map((incident) => (
        <Card key={incident.id} className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg flex justify-between items-center">
              <span>{incident.id}</span>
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
                </DropdownMenuContent>
              </DropdownMenu>
            </CardTitle>
            <CardDescription>{incident.location}</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow space-y-2 text-sm">
             <p><strong>Meter ID:</strong> {incident.meterId}</p>
             <p><strong>Date:</strong> {incident.date}</p>
          </CardContent>
          <CardFooter className="flex gap-2 items-center">
            <Badge variant={incident.status === 'Resolved' ? 'default' : (incident.status === 'Pending' || incident.status === 'To be rechecked' ? 'destructive' : 'secondary')}>
                {incident.status}
            </Badge>
            {isOverdue(incident) && <Badge variant="destructive">Overdue</Badge>}
          </CardFooter>
        </Card>
      ))}
    </div>
  );
  
  const renderSkeleton = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </CardContent>
            <CardFooter>
               <Skeleton className="h-6 w-1/4" />
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )

  if(loading) {
    return (
      <Card>
        <CardHeader>
            <CardTitle>Theft Alerts</CardTitle>
            <CardDescription>A list of all theft alerts in the system.</CardDescription>
        </CardHeader>
        <CardContent>
            {renderSkeleton()}
        </CardContent>
      </Card>
    )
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
            <TabsList className="grid w-full grid-cols-5 mb-4">
              <TabsTrigger value="all">All <Badge variant="secondary" className="ml-2">{getCount('All')}</Badge></TabsTrigger>
              <TabsTrigger value="pending">Pending <Badge variant="secondary" className="ml-2">{getCount('Pending')}</Badge></TabsTrigger>
              <TabsTrigger value="in-progress">In Progress <Badge variant="secondary" className="ml-2">{getCount('In Progress')}</Badge></TabsTrigger>
              <TabsTrigger value="rechecked">Rechecked <Badge variant="secondary" className="ml-2">{getCount('To be rechecked')}</Badge></TabsTrigger>
              <TabsTrigger value="resolved">Resolved <Badge variant="secondary" className="ml-2">{getCount('Resolved')}</Badge></TabsTrigger>
            </TabsList>
          <TabsContent value="all">
            {renderIncidentCards(filteredIncidents('All'))}
          </TabsContent>
          <TabsContent value="pending">
             {renderIncidentCards(filteredIncidents('Pending'))}
          </TabsContent>
          <TabsContent value="in-progress">
             {renderIncidentCards(filteredIncidents('In Progress'))}
          </TabsContent>
          <TabsContent value="rechecked">
            {renderIncidentCards(filteredIncidents('To be rechecked'))}
          </TabsContent>
          <TabsContent value="resolved">
            {renderIncidentCards(filteredIncidents('Resolved'))}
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
