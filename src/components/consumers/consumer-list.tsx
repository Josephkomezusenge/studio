
"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, Timestamp, query, orderBy, doc, updateDoc, deleteDoc, getDocs, writeBatch } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, User, Phone, MapPin, Calendar, Gauge, Wallet, Edit, Trash2, UserPlus, Lock, Search, Filter } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '../ui/skeleton';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { format } from 'date-fns';
import { getConsumers, updateConsumer, deleteConsumer as deleteConsumerFromService } from '@/services/consumer-data';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useToast } from '@/hooks/use-toast';
import { addConsumerToFirestore } from '@/services/firestore';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ScrollArea } from '../ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';


interface DisplayConsumer {
  id: string; // This will be the Firestore document ID for new users, or the meterId for seeded data
  username: string;
  phoneNumber: string;
  location: string;
  meterId: string;
  createdAt: Date | null;
  status: 'Active' | 'Inactive' | 'Alert';
  balance: number;
}

export function ConsumerList() {
  const [allConsumers, setAllConsumers] = useState<DisplayConsumer[]>([]);
  const [filteredConsumers, setFilteredConsumers] = useState<DisplayConsumer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newConsumer, setNewConsumer] = useState({
      username: '',
      meterId: '',
      phoneNumber: '',
      location: '',
      password: '',
  });
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();
  const [filters, setFilters] = useState({
    name: '',
    location: '',
    status: 'all',
  });

  const fetchConsumers = async () => {
    setLoading(true);

    const staticConsumers = await getConsumers();
    const formattedStaticConsumers: DisplayConsumer[] = staticConsumers.map(c => ({
        id: c.id,
        username: c.name,
        phoneNumber: 'N/A', 
        location: c.location,
        meterId: c.id,
        createdAt: null,
        status: c.status,
        balance: c.balance,
    }));
    
    setAllConsumers(formattedStaticConsumers);

    const consumersCollection = collection(db, "consumers");
    const q = query(consumersCollection, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const firestoreConsumers: DisplayConsumer[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          username: data.username || 'N/A',
          phoneNumber: data.phoneNumber || 'N/A',
          location: data.location || 'N/A',
          meterId: data.meterId || 'N/A',
          createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
          status: 'Active',
          balance: Math.floor(Math.random() * 200),
        };
      });
      
      setAllConsumers(prevConsumers => {
         const combined = [...firestoreConsumers, ...prevConsumers.filter(p => !firestoreConsumers.some(f => f.meterId === p.meterId))];
         const unique = Array.from(new Map(combined.map(item => [item.meterId, item])).values());
         return unique;
      });

      setLoading(false);
    }, (error) => {
        console.error("Error fetching consumers:", error);
        setLoading(false);
    });

    return unsubscribe;
  }

  useEffect(() => {
    const unsubscribePromise = fetchConsumers();
    return () => {
      unsubscribePromise.then(unsubscribe => unsubscribe());
    };
  }, []);

  useEffect(() => {
    let consumers = allConsumers;
    if(filters.name) {
        consumers = consumers.filter(c => c.username.toLowerCase().includes(filters.name.toLowerCase()));
    }
    if(filters.location) {
        consumers = consumers.filter(c => c.location.toLowerCase().includes(filters.location.toLowerCase()));
    }
    if(filters.status !== 'all') {
        consumers = consumers.filter(c => c.status === filters.status);
    }
    setFilteredConsumers(consumers);
  }, [filters, allConsumers]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewConsumer(prev => ({...prev, [name]: value}));
  }
  
  const handleFilterChange = (type: 'name' | 'location' | 'status', value: string) => {
    setFilters(prev => ({ ...prev, [type]: value }));
  }

  const handleCreateConsumer = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    const firestoreResult = await addConsumerToFirestore({
      username: newConsumer.username,
      meterId: newConsumer.meterId,
      phoneNumber: newConsumer.phoneNumber,
      location: newConsumer.location,
    });

     if (firestoreResult.success) {
      const existingUsers = JSON.parse(localStorage.getItem('signed_up_users') || '[]');
      const newUserCredentials = { 
          username: newConsumer.username, 
          password: newConsumer.password, 
          meterId: newConsumer.meterId, 
          phoneNumber: newConsumer.phoneNumber, 
          location: newConsumer.location, 
          role: 'consumer' 
      };
      existingUsers.push(newUserCredentials);
      localStorage.setItem('signed_up_users', JSON.stringify(existingUsers));

      toast({
        title: "Consumer Created",
        description: `${newConsumer.username} has been added to the system.`,
      });
      setIsCreateDialogOpen(false);
      setNewConsumer({ username: '', meterId: '', phoneNumber: '', location: '', password: '' });
      fetchConsumers();
    } else {
      toast({
        title: "Creation Failed",
        description: firestoreResult.error || "Could not create the consumer. Please try again.",
        variant: "destructive",
      });
    }

    setIsCreating(false);
  }
  
  const renderSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex-row gap-4 items-center">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex-grow space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-full" />
            </CardContent>
            <CardFooter>
               <Skeleton className="h-6 w-20 rounded-full" />
            </CardFooter>
          </Card>
        ))}
    </div>
  )

  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>All Consumers</CardTitle>
                <CardDescription>A list of all consumers in the system, updated in real-time.</CardDescription>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                    <Button>
                        <UserPlus className="mr-2 h-4 w-4"/>
                        Create Consumer
                    </Button>
                </DialogTrigger>
                <DialogContent>
                     <DialogHeader>
                        <DialogTitle>Create New Consumer</DialogTitle>
                        <DialogDescription>Fill out the form to add a new consumer account to the system.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateConsumer} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input id="username" name="username" value={newConsumer.username} onChange={handleInputChange} required />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="meterId">Meter ID</Label>
                            <Input id="meterId" name="meterId" value={newConsumer.meterId} onChange={handleInputChange} required />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="location">Location</Label>
                            <Input id="location" name="location" value={newConsumer.location} onChange={handleInputChange} required />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="phoneNumber">Phone Number</Label>
                            <Input id="phoneNumber" name="phoneNumber" type="tel" value={newConsumer.phoneNumber} onChange={handleInputChange} required />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" name="password" type="password" value={newConsumer.password} onChange={handleInputChange} required />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={isCreating}>{isCreating ? 'Creating...' : 'Create Consumer'}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
        <div className="mt-4 pt-4 border-t flex items-center gap-4">
            <Input 
                placeholder="Filter by name..." 
                value={filters.name}
                onChange={(e) => handleFilterChange('name', e.target.value)}
                className="max-w-sm"
            />
            <Input 
                placeholder="Filter by location..." 
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="max-w-sm"
            />
             <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                    <SelectItem value="Alert">Alert</SelectItem>
                </SelectContent>
            </Select>
        </div>
      </CardHeader>
      <CardContent>
          {loading ? (
             renderSkeleton()
          ) : (
            <ScrollArea className="h-[70vh] w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pr-4">
                    {filteredConsumers.map((consumer) => (
                        <Link href={`/consumers/${consumer.id}`} key={consumer.id}>
                          <Card className="flex flex-col h-full hover:shadow-lg transition-shadow duration-300">
                            <CardHeader className="flex-row gap-4 items-center">
                               <Avatar className="w-12 h-12 border">
                                 <AvatarFallback>{consumer.username.charAt(0).toUpperCase()}</AvatarFallback>
                               </Avatar>
                               <div className="flex-grow">
                                 <CardTitle className="text-xl">
                                    {consumer.username}
                                </CardTitle>
                                <CardDescription className="flex items-center gap-1.5"><MapPin size={14}/>{consumer.location}</CardDescription>
                               </div>
                            </CardHeader>
                            <CardContent className="flex-grow space-y-2 text-sm text-muted-foreground">
                                <p className="flex items-center gap-2"><Gauge size={16} className="text-primary"/> <strong>Meter ID:</strong> {consumer.meterId}</p>
                                <p className="flex items-center gap-2"><Phone size={16} className="text-primary"/> <strong>Phone:</strong> {consumer.phoneNumber}</p>
                                 <p className="flex items-center gap-2"><Wallet size={16} className="text-primary"/> <strong>Balance:</strong> {consumer.balance.toFixed(2)} kWh</p>
                                {consumer.createdAt && <p className="flex items-center gap-2"><Calendar size={16} className="text-primary"/> <strong>Registered:</strong> {format(consumer.createdAt, 'PP')}</p>}
                            </CardContent>
                            <CardFooter>
                                <Badge variant={consumer.status === 'Active' ? 'default' : consumer.status === 'Alert' ? 'destructive' : 'secondary'}>{consumer.status}</Badge>
                            </CardFooter>
                          </Card>
                        </Link>
                    ))}
                </div>
            </ScrollArea>
          )}
      </CardContent>
    </Card>
    </>
  );
}
