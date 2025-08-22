
"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, User } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Incident } from "@/services/consumer-data"
import { useEffect, useState } from "react"
import { AlertDetailsDialog } from "../alerts/alert-details-dialog"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { Avatar, AvatarFallback } from "../ui/avatar"
import { Badge } from "../ui/badge"

export function RecentIncidents() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    async function fetchIncidents() {
      const response = await fetch('/api/incidents?limit=100');
      const allIncidents = await response.json();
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
  
  const isOverdue = (incident: Incident) => {
      return incident.resolutionDeadline && new Date() > new Date(incident.resolutionDeadline) && incident.status !== 'Resolved';
  }

  return (
    <>
    <Card className="h-full bg-accent/20">
      <CardHeader>
        <CardTitle>All Incidents</CardTitle>
        <CardDescription>A slideshow of all theft alerts in the system.</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-center h-full">
        <Carousel className="w-full max-w-md" opts={{ loop: true }}>
          <CarouselContent>
            {incidents.map((incident) => (
               <CarouselItem key={incident.id}>
                <div className="p-1">
                    <Card className="flex flex-col h-[380px] bg-card">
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
                         <p className="font-semibold">Case ID: {incident.id}</p>
                         <p><strong>Meter ID:</strong> {incident.meterId}</p>
                         <p><strong>Reported On:</strong> {incident.date}</p>
                         <p className="pt-2"><strong>Report:</strong></p>
                         <p className="line-clamp-3 text-muted-foreground">{incident.report}</p>
                      </CardContent>
                      <CardFooter className="flex gap-2 items-center flex-wrap pt-4">
                        <Badge variant={incident.status === 'Resolved' ? 'default' : (incident.status === 'Pending' || incident.status === 'To be rechecked' ? 'destructive' : 'secondary')}>
                            {incident.status}
                        </Badge>
                        {isOverdue(incident) && <Badge variant="destructive">Overdue</Badge>}
                      </CardFooter>
                    </Card>
                </div>
               </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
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
