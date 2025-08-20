"use client";

import { useEffect, useState } from 'react';
import { getRecentIncidents, Incident } from '@/services/consumer-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, User } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '../ui/skeleton';
import { AlertDetailsDialog } from './alert-details-dialog';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback } from '../ui/avatar';

type AlertListProps = {
  defaultTab?: 'all' | 'pending' | 'in-progress' | 'rechecked' | 'resolved';
}

export function AlertList({ defaultTab = 'all' }: AlertListProps) {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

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
  
  const handleTabChange = (value: string) => {
    router.push(value === 'all' ? '/alerts' : `/alerts/${value}`);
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
    setIncidents(prevIncidents => 
      prevIncidents.map(inc => 
        inc.id === updatedIncident.id ? updatedIncident : inc
      )
    );
  };

  const filteredIncidents = (status: 'all' | 'pending' | 'in-progress' | 'resolved' | 'rechecked') => {
    const statusMap = {
      'all': 'All',
      'pending': 'Pending',
      'in-progress': 'In Progress',
      'resolved': 'Resolved',
      'rechecked': 'To be rechecked'
    }
    const mappedStatus = statusMap[status]
    if (mappedStatus === 'All') return incidents;
    if (mappedStatus === 'Resolved') return incidents.filter(incident => incident.status === 'Resolved');
    if (mappedStatus === 'In Progress') return incidents.filter(incident => (incident.status === 'In Progress' || incident.status.startsWith('Technician Assigned')) && incident.status !== 'Resolved');
    if (mappedStatus === 'To be rechecked') return incidents.filter(incident => incident.status === 'To be rechecked');
    return incidents.filter(incident => incident.status === mappedStatus);
  }
  
  const getCount = (status: 'all' | 'pending' | 'in-progress' | 'resolved' | 'rechecked') => {
    return filteredIncidents(status).length;
  }

  const isOverdue = (incident: Incident) => {
      return incident.resolutionDeadline && new Date() > new Date(incident.resolutionDeadline) && incident.status !== 'Resolved';
  }

  const renderIncidentCards = (data: Incident[]) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {data.map((incident) => (
        <Card key={incident.id} className="flex flex-col">
           <CardHeader className="flex-row gap-4 items-center">
               <Avatar className="w-12 h-12 border">
                 <AvatarFallback><User /></AvatarFallback>
               </Avatar>
               <div className="flex-grow">
                 <CardTitle className="text-xl">
                    {incident.consumerName}
                </CardTitle>
                <CardDescription>{incident.location}</CardDescription>
               </div>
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
            </CardHeader>
          <CardContent className="flex-grow space-y-2 text-sm">
             <p><strong>Case ID:</strong> {incident.id}</p>
             <p><strong>Meter ID:</strong> {incident.meterId}</p>
             <p><strong>Reported On:</strong> {incident.date}</p>
          </CardContent>
          <CardFooter className="flex gap-2 items-center flex-wrap">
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
         <Tabs defaultValue={defaultTab} onValueChange={handleTabChange}>
            <TabsList className="grid w-full grid-cols-5 mb-4">
              <TabsTrigger value="all">All <Badge variant="secondary" className="ml-2">{getCount('all')}</Badge></TabsTrigger>
              <TabsTrigger value="pending">Pending <Badge variant="secondary" className="ml-2">{getCount('pending')}</Badge></TabsTrigger>
              <TabsTrigger value="in-progress">In Progress <Badge variant="secondary" className="ml-2">{getCount('in-progress')}</Badge></TabsTrigger>
              <TabsTrigger value="rechecked">Rechecked <Badge variant="secondary" className="ml-2">{getCount('rechecked')}</Badge></TabsTrigger>
              <TabsTrigger value="resolved">Resolved <Badge variant="secondary" className="ml-2">{getCount('resolved')}</Badge></TabsTrigger>
            </TabsList>
          <TabsContent value="all">
            {renderIncidentCards(filteredIncidents('all'))}
          </TabsContent>
          <TabsContent value="pending">
             {renderIncidentCards(filteredIncidents('pending'))}
          </TabsContent>
          <TabsContent value="in-progress">
             {renderIncidentCards(filteredIncidents('in-progress'))}
          </TabsContent>
          <TabsContent value="rechecked">
            {renderIncidentCards(filteredIncidents('rechecked'))}
          </TabsContent>
          <TabsContent value="resolved">
            {renderIncidentCards(filteredIncidents('resolved'))}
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
