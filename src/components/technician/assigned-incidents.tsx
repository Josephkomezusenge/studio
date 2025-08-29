
"use client";

import { useEffect, useState } from 'react';
import { Incident, getIncidentsByTechnician, updateIncident } from '@/services/consumer-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '../ui/skeleton';
import { IncidentReportDialog } from './incident-report-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from 'date-fns';

type AssignedIncidentsProps = {
  technicianName: string;
}

export function AssignedIncidents({ technicianName }: AssignedIncidentsProps) {
  const [allIncidents, setAllIncidents] = useState<Incident[]>([]);
  const [filteredIncidents, setFilteredIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('open');

  async function fetchIncidents() {
      setLoading(true);
      const incidentsData = await getIncidentsByTechnician(technicianName);
      setAllIncidents(incidentsData);
      setLoading(false);
  }

  useEffect(() => {
    fetchIncidents();
  }, [technicianName]);

  useEffect(() => {
    let incidents = allIncidents;
    if (activeTab === 'open') {
        incidents = allIncidents.filter(incident => incident.status !== 'Resolved');
    } else {
        incidents = allIncidents.filter(incident => incident.status === 'Resolved');
    }
    setFilteredIncidents(incidents);
  }, [activeTab, allIncidents]);
  
  const handleTabChange = (value: 'open' | 'resolved') => {
    setActiveTab(value);
  }

  const handleViewDetails = (incident: Incident) => {
    setSelectedIncident(incident);
    setIsDialogOpen(true);
  };
  
  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedIncident(null);
  };
  
  const handleUpdateIncident = (updatedIncident: Incident) => {
    setAllIncidents(prevIncidents => 
      prevIncidents.map(inc => 
        inc.id === updatedIncident.id ? updatedIncident : inc
      )
    );
  };
  
  const getCount = (status: 'open' | 'resolved') => {
    if (status === 'open') return allIncidents.filter(i => i.status !== 'Resolved').length;
    return allIncidents.filter(i => i.status === 'Resolved').length;
  }

  const isOverdue = (incident: Incident) => {
      return incident.resolutionDeadline && new Date() > new Date(incident.resolutionDeadline) && incident.status !== 'Resolved';
  }

  const renderIncidentCards = (data: Incident[]) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {data.map((incident) => (
        <Card key={incident.id} className="flex flex-col">
           <CardHeader>
               <div>
                 <CardTitle className="text-xl">
                    Case ID: {incident.id}
                </CardTitle>
                <CardDescription>{incident.consumerName} - {incident.location}</CardDescription>
               </div>
            </CardHeader>
          <CardContent className="flex-grow space-y-2 text-sm">
             <p><strong>Meter ID:</strong> {incident.meterId}</p>
             {incident.assignmentDate && <p><strong>Assigned On:</strong> {format(new Date(incident.assignmentDate), 'PP')}</p>}
             {incident.resolutionDeadline && <p><strong>Deadline:</strong> {format(new Date(incident.resolutionDeadline), 'PP')}</p>}
             <p className="pt-2 text-muted-foreground line-clamp-3">{incident.report}</p>
          </CardContent>
          <CardFooter className="flex justify-between items-center">
            <div className="flex gap-2">
                <Badge variant={incident.status === 'Resolved' ? 'default' : 'secondary'}>
                    {incident.status.replace(`(${technicianName})`, '').trim()}
                </Badge>
                {isOverdue(incident) && <Badge variant="destructive">Overdue</Badge>}
            </div>
            <Button onClick={() => handleViewDetails(incident)}>
                {incident.status === 'Resolved' ? 'View Report' : 'Update Report'}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
  
  const renderSkeleton = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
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
               <Skeleton className="h-10 w-24" />
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>My Assigned Tickets</CardTitle>
        <CardDescription>A list of all service tickets assigned to you.</CardDescription>
      </CardHeader>
      <CardContent>
         <Tabs defaultValue={activeTab} onValueChange={(value) => handleTabChange(value as any)}>
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="open">Open Tickets <Badge variant="secondary" className="ml-2">{getCount('open')}</Badge></TabsTrigger>
              <TabsTrigger value="resolved">Resolved Tickets <Badge variant="secondary" className="ml-2">{getCount('resolved')}</Badge></TabsTrigger>
            </TabsList>
            <TabsContent value="open">
              {loading ? renderSkeleton() : renderIncidentCards(filteredIncidents)}
            </TabsContent>
            <TabsContent value="resolved">
              {loading ? renderSkeleton() : renderIncidentCards(filteredIncidents)}
            </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
    <IncidentReportDialog
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
        incident={selectedIncident}
        onUpdateIncident={handleUpdateIncident}
    />
    </>
  );
}
