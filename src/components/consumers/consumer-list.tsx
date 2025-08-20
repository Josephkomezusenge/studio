"use client";

import { useEffect, useState } from 'react';
import { getConsumers, Consumer } from '@/services/consumer-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, User } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '../ui/skeleton';
import { Avatar, AvatarFallback } from '../ui/avatar';

export function ConsumerList() {
  const [consumers, setConsumers] = useState<Consumer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const data = await getConsumers();
      setConsumers(data);
      setLoading(false);
    }
    fetchData();
  }, []);

  const getStatusBadgeVariant = (status: 'Active' | 'Inactive' | 'Alert'): 'default' | 'secondary' | 'destructive' => {
    switch (status) {
      case 'Active':
        return 'default';
      case 'Inactive':
        return 'secondary';
      case 'Alert':
        return 'destructive';
      default:
        return 'default';
    }
  }
  
  const renderSkeleton = () => (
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
  )

  if (loading) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>All Consumers</CardTitle>
                <CardDescription>A list of all consumers in the system.</CardDescription>
            </CardHeader>
            <CardContent>
                {renderSkeleton()}
            </CardContent>
        </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Consumers</CardTitle>
        <CardDescription>A list of all consumers in the system.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {consumers.map((consumer) => (
          <Card key={consumer.id} className="flex flex-col">
            <CardHeader className="flex-row gap-4 items-center">
               <Avatar className="w-12 h-12 border">
                 <AvatarFallback><User /></AvatarFallback>
               </Avatar>
               <div className="flex-grow">
                 <CardTitle className="text-xl">
                    {consumer.name}
                </CardTitle>
                <CardDescription>{consumer.location}</CardDescription>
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
                    <DropdownMenuItem>View Details</DropdownMenuItem>
                    <DropdownMenuItem>Check Consumption</DropdownMenuItem>
                    <DropdownMenuItem>Disconnect Meter</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </CardHeader>
            <CardContent className="flex-grow space-y-2 text-sm">
                <p><strong>Meter ID:</strong> {consumer.id}</p>
                <p><strong>GPS Coordinates:</strong> {consumer.gpsData}</p>
            </CardContent>
            <CardFooter>
                <Badge variant={getStatusBadgeVariant(consumer.status)}>{consumer.status}</Badge>
            </CardFooter>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}
