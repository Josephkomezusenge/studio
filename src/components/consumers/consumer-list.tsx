
"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, Timestamp, query, orderBy, doc, updateDoc, deleteDoc, getDocs, writeBatch } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, User, Phone, MapPin, Calendar, Gauge, Wallet, Edit, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '../ui/skeleton';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { format } from 'date-fns';
import { getConsumers, updateConsumer, deleteConsumer as deleteConsumerFromService } from '@/services/consumer-data';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useToast } from '@/hooks/use-toast';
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
  const [consumers, setConsumers] = useState<DisplayConsumer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingConsumer, setEditingConsumer] = useState<DisplayConsumer | null>(null);
  const [formData, setFormData] = useState({ username: '', phoneNumber: '', location: '' });
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [consumerToDelete, setConsumerToDelete] = useState<DisplayConsumer | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    setLoading(true);

    getConsumers().then(staticConsumers => {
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
       setConsumers(formattedStaticConsumers);
    });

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
      
      setConsumers(prevConsumers => {
         const combined = [...firestoreConsumers, ...prevConsumers.filter(p => !firestoreConsumers.some(f => f.meterId === p.meterId))];
         const unique = Array.from(new Map(combined.map(item => [item.meterId, item])).values());
         return unique;
      });

      setLoading(false);
    }, (error) => {
        console.error("Error fetching consumers:", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);
  
  const handleFormOpen = (consumer: DisplayConsumer) => {
    setEditingConsumer(consumer);
    setFormData({ username: consumer.username, phoneNumber: consumer.phoneNumber, location: consumer.location });
    setIsFormOpen(true);
  }

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingConsumer(null);
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingConsumer) return;

    await updateConsumer(editingConsumer.id, formData);
    
    // Optimistically update UI
    setConsumers(consumers.map(c => c.id === editingConsumer.id ? { ...c, ...formData } : c));
    toast({ title: "Consumer Updated", description: "The consumer's details have been updated." });
    handleFormClose();
  }
  
  const openDeleteDialog = (consumer: DisplayConsumer) => {
    setConsumerToDelete(consumer);
    setIsDeleteDialogOpen(true);
  };
  
  const handleDeleteConsumer = async () => {
    if (!consumerToDelete) return;
    
    await deleteConsumerFromService(consumerToDelete.id, consumerToDelete.username);

    // Optimistically update UI
    setConsumers(consumers.filter(c => c.id !== consumerToDelete.id));
    toast({ title: "Consumer Deleted", description: `${consumerToDelete.username} has been removed.`, variant: 'destructive' });
    setIsDeleteDialogOpen(false);
    setConsumerToDelete(null);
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

  if (loading) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>All Consumers</CardTitle>
                <CardDescription>A list of all consumers in the system, updated in real-time.</CardDescription>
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
        <CardTitle>All Consumers</CardTitle>
        <CardDescription>A list of all consumers in the system, updated in real-time.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {consumers.map((consumer) => (
          <Card key={consumer.id} className="flex flex-col">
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
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                    <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                    </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={() => handleFormOpen(consumer)}>
                            <Edit className="mr-2 h-4 w-4" /> Edit Consumer
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => openDeleteDialog(consumer)} className="text-red-500 focus:text-red-500">
                             <Trash2 className="mr-2 h-4 w-4" /> Delete Consumer
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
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
        ))}
      </CardContent>
    </Card>
    
    <Dialog open={isFormOpen} onOpenChange={handleFormClose}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Edit Consumer</DialogTitle>
                <DialogDescription>
                   Update the details for {editingConsumer?.username}.
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleFormSubmit} className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input id="phoneNumber" value={formData.phoneNumber} onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
                </div>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={handleFormClose}>Cancel</Button>
                    <Button type="submit">Save Changes</Button>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
    
    <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the consumer's account and all associated data.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => setConsumerToDelete(null)}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDeleteConsumer} className="bg-destructive hover:bg-destructive/90">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
