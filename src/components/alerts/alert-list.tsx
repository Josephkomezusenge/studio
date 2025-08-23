
"use client";

import { useEffect, useState } from 'react';
import { Incident } from '@/services/consumer-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, User, Search } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '../ui/skeleton';
import { AlertDetailsDialog } from './alert-details-dialog';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Input } from '../ui/input';

type AlertListProps = {
  defaultTab?: 'all' | 'pending' | 'in-progress' | 'rechecked' | 'resolved';
}

export function AlertList({ defaultTab = 'all' }: AlertListProps) {
  const [allIncidents, setAllIncidents] = useState<Incident[]>([]);
  const [filteredIncidents, setFilteredIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    async function fetchIncidents() {
      setLoading(true);
      const response = await fetch('/api/incidents?limit=100');
      const incidentsData = await response.json(); 
      setAllIncidents(incidentsData);
      setLoading(false);
    }
    fetchIncidents();
  }, []);

  useEffect(() => {
    const filterByStatus = (incidents: Incident[]) => {
        const statusMap = {
          'all': 'All',
          'pending': 'Pending',
          'in-progress': 'In Progress',
          'resolved': 'Resolved',
          'rechecked': 'To be rechecked'
        }
        const mappedStatus = statusMap[activeTab];
        if (mappedStatus === 'All') return incidents;
        if (mappedStatus === 'Resolved') return incidents.filter(incident => incident.status === 'Resolved');
        if (mappedStatus === 'In Progress') return incidents.filter(incident => (incident.status === 'In Progress' || incident.status.startsWith('Technician Assigned')) && incident.status !== 'Resolved');
        if (mappedStatus === 'To be rechecked') return incidents.filter(incident => incident.status === 'To be rechecked');
        return incidents.filter(incident => incident.status === mappedStatus);
    }
    
    let incidents = filterByStatus(allIncidents);
    
    if (searchTerm) {
        incidents = incidents.filter(incident => 
            incident.consumerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            incident.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
            incident.id.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }

    setFilteredIncidents(incidents);
  }, [searchTerm, activeTab, allIncidents]);
  
  const handleTabChange = (value: 'all' | 'pending' | 'in-progress' | 'rechecked' | 'resolved') => {
    setActiveTab(value);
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
    setAllIncidents(prevIncidents => 
      prevIncidents.map(inc => 
        inc.id === updatedIncident.id ? updatedIncident : inc
      )
    );
  };
  
  const getCount = (status: 'all' | 'pending' | 'in-progress' | 'resolved' | 'rechecked') => {
     const statusMap = {
      'all': 'All',
      'pending': 'Pending',
      'in-progress': 'In Progress',
      'resolved': 'Resolved',
      'rechecked': 'To be rechecked'
    }
    const mappedStatus = statusMap[status]
    if (mappedStatus === 'All') return allIncidents.length;
    if (mappedStatus === 'Resolved') return allIncidents.filter(incident => incident.status === 'Resolved').length;
    if (mappedStatus === 'In Progress') return allIncidents.filter(incident => (incident.status === 'In Progress' || incident.status.startsWith('Technician Assigned')) && incident.status !== 'Resolved').length;
    if (mappedStatus === 'To be rechecked') return allIncidents.filter(incident => incident.status === 'To be rechecked').length;
    return allIncidents.filter(incident => incident.status === mappedStatus).length;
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

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>Theft Alerts</CardTitle>
        <CardDescription>A list of all theft alerts in the system.
        </CardDescription>
        <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Filter by name, location, or case ID..."
              className="w-full pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
      </CardHeader>
      <CardContent>
         <Tabs defaultValue={defaultTab} onValueChange={(value) => handleTabChange(value as any)}>
            <TabsList className="grid w-full grid-cols-5 mb-4">
              <TabsTrigger value="all">All <Badge variant="secondary" className="ml-2">{getCount('all')}</Badge></TabsTrigger>
              <TabsTrigger value="pending">Pending <Badge variant="secondary" className="ml-2">{getCount('pending')}</Badge></TabsTrigger>
              <TabsTrigger value="in-progress">In Progress <Badge variant="secondary" className="ml-2">{getCount('in-progress')}</Badge></TabsTrigger>
              <TabsTrigger value="rechecked">Rechecked <Badge variant="secondary" className="ml-2">{getCount('rechecked')}</Badge></TabsTrigger>
              <TabsTrigger value="resolved">Resolved <Badge variant="secondary" className="ml-2">{getCount('resolved')}</Badge></TabsTrigger>
            </TabsList>
            <TabsContent value="all">
              {loading ? renderSkeleton() : renderIncidentCards(filteredIncidents)}
            </TabsContent>
            <TabsContent value="pending">
              {loading ? renderSkeleton() : renderIncidentCards(filteredIncidents)}
            </TabsContent>
            <TabsContent value="in-progress">
              {loading ? renderSkeleton() : renderIncidentCards(filteredIncidents)}
            </TabsContent>
            <TabsContent value="rechecked">
              {loading ? renderSkeleton() : renderIncidentCards(filteredIncidents)}
            </TabsContent>
            <TabsContent value="resolved">
              {loading ? renderSkeleton() : renderIncidentCards(filteredIncidents)}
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
