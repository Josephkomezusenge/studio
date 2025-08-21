
"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, Timestamp, getDocs } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, User } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '../ui/skeleton';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { format } from 'date-fns';

interface FirestoreConsumer {
  id: string;
  username: string;
  phoneNumber: string;
  location: string;
  createdAt: Timestamp;
}

export function ConsumerList() {
  const [consumers, setConsumers] = useState<FirestoreConsumer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAndSubscribe = async () => {
      setLoading(true);
      
      // Initial fetch to prevent empty state on first render
      const initialSnapshot = await getDocs(collection(db, "consumers"));
      const initialConsumers: FirestoreConsumer[] = [];
      initialSnapshot.forEach((doc) => {
        const data = doc.data();
        initialConsumers.push({ 
          id: doc.id,
          username: data.username,
          phoneNumber: data.phoneNumber,
          location: data.location,
          createdAt: data.createdAt,
        });
      });
      setConsumers(initialConsumers.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis()));
      setLoading(false);

      // Set up real-time listener
      const unsubscribe = onSnapshot(collection(db, "consumers"), (snapshot) => {
        const consumersData: FirestoreConsumer[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          consumersData.push({ 
            id: doc.id,
            username: data.username,
            phoneNumber: data.phoneNumber,
            location: data.location,
            createdAt: data.createdAt,
          });
        });
        setConsumers(consumersData.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis()));
      });

      return unsubscribe;
    };

    const unsubscribePromise = fetchAndSubscribe();

    // Cleanup subscription on unmount
    return () => {
      unsubscribePromise.then(unsubscribe => unsubscribe && unsubscribe());
    };
  }, []);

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
        <CardDescription>A list of all consumers in the system, updated in real-time.</CardDescription>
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
                    {consumer.username}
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
                <p><strong>Phone:</strong> {consumer.phoneNumber}</p>
                <p><strong>Registered:</strong> {format(consumer.createdAt.toDate(), 'PPP')}</p>
            </CardContent>
            <CardFooter>
                <Badge variant='default'>Active</Badge>
            </CardFooter>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}
