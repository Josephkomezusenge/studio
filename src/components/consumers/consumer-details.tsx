

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Consumer, BillingHistoryItem, getConsumerById, getBillingHistoryForConsumer, updateConsumer, deleteConsumer } from "@/services/consumer-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "../ui/badge";
import { Skeleton } from "../ui/skeleton";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { User, MapPin, Gauge, ShieldCheck, Wallet, Edit, Trash2, Phone, BarChart, Lock } from "lucide-react";
import { Separator } from "../ui/separator";
import { BillingHistory } from "../profile/billing-history";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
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
import { StatisticsChart } from "../profile/statistics-chart";
import { ScrollArea } from "../ui/scroll-area";

interface ConsumerDetailsProps {
    consumerId: string;
}

export function ConsumerDetails({ consumerId }: ConsumerDetailsProps) {
    const [consumer, setConsumer] = useState<Consumer | null>(null);
    const [billingHistory, setBillingHistory] = useState<BillingHistoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [formData, setFormData] = useState({ username: '', location: '', phoneNumber: '', password: '', confirmPassword: '' });
    const { toast } = useToast();
    const router = useRouter();

    const fetchConsumerData = async () => {
        setLoading(true);
        const [consumerData, historyData] = await Promise.all([
            getConsumerById(consumerId),
            getBillingHistoryForConsumer(consumerId)
        ]);

        if (consumerData) {
            setConsumer(consumerData);
            setFormData({ username: consumerData.name, location: consumerData.location, phoneNumber: consumerData.phoneNumber || '', password: '', confirmPassword: '' });
        } else {
            toast({ title: "Error", description: "Consumer not found.", variant: 'destructive' });
            router.push('/consumers');
        }
        
        setBillingHistory(historyData);
        setLoading(false);
    };

    useEffect(() => {
        fetchConsumerData();
    }, [consumerId]);

    const handleFormOpen = () => {
        if (!consumer) return;
        setFormData({ username: consumer.name, location: consumer.location, phoneNumber: consumer.phoneNumber || '', password: '', confirmPassword: '' });
        setIsFormOpen(true);
    };

    const handleFormClose = () => {
        setIsFormOpen(false);
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!consumer) return;
        
        if (formData.password && formData.password !== formData.confirmPassword) {
            toast({
                title: "Update Failed",
                description: "Passwords do not match.",
                variant: "destructive",
            });
            return;
        }

        await updateConsumer(consumer.id, consumer.name, {
            username: formData.username,
            location: formData.location,
            phoneNumber: formData.phoneNumber,
            password: formData.password,
        });
        setConsumer({ ...consumer, name: formData.username, location: formData.location, phoneNumber: formData.phoneNumber });
        toast({ title: "Consumer Updated", description: "The consumer's details have been updated." });
        handleFormClose();
    };

    const handleDeleteConsumer = async () => {
        if (!consumer) return;
        await deleteConsumer(consumer.id, consumer.name);
        toast({ title: "Consumer Deleted", description: `${consumer.name} has been removed.`, variant: 'destructive' });
        router.push('/consumers');
    };

    if (loading) {
        return <Skeleton className="h-96 w-full" />;
    }

    if (!consumer) {
        return null; // Or a "not found" component
    }

    const getStatusBadgeVariant = (status: 'Active' | 'Inactive' | 'Alert' | undefined): 'default' | 'secondary' | 'destructive' => {
        if (!status) return 'secondary';
        switch (status) {
            case 'Active': return 'default';
            case 'Inactive': return 'secondary';
            case 'Alert': return 'destructive';
            default: return 'secondary';
        }
    };

    return (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-4">
                                <Avatar className="h-16 w-16 border-2 border-primary">
                                    <AvatarFallback className="text-2xl">{consumer.name.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <CardTitle className="text-2xl">{consumer.name}</CardTitle>
                                    <CardDescription>Consumer Profile</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div className="flex items-center gap-3"><MapPin size={16}/> {consumer.location}</div>
                            <Separator />
                            <div className="flex items-center gap-3"><Phone size={16}/> {consumer.phoneNumber || 'N/A'}</div>
                            <Separator />
                            <div className="flex items-center gap-3"><Gauge size={16}/> <strong>Meter ID:</strong> {consumer.id}</div>
                            <Separator />
                            <div className="flex items-center gap-3"><Wallet size={16}/> <strong>Balance:</strong> {consumer.balance.toFixed(2)} kWh</div>
                             <Separator />
                            <div className="flex items-center gap-3"><ShieldCheck size={16}/> <strong>Status:</strong> <Badge variant={getStatusBadgeVariant(consumer.status)}>{consumer.status}</Badge></div>
                        </CardContent>
                        <CardFooter className="flex gap-2">
                             <Button onClick={handleFormOpen}><Edit className="mr-2 h-4 w-4"/> Edit</Button>
                             <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)}><Trash2 className="mr-2 h-4 w-4"/> Delete</Button>
                        </CardFooter>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BarChart /> Daily Usage Analysis
                            </CardTitle>
                            <CardDescription>
                                Consumption over the last 7 days.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <StatisticsChart />
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                     <BillingHistory history={billingHistory} loading={loading} onBillDeleted={fetchConsumerData} />
                </div>
            </div>

            <Dialog open={isFormOpen} onOpenChange={handleFormClose}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Consumer</DialogTitle>
                        <DialogDescription>Update the details for {consumer?.name}.</DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="max-h-[70vh] pr-6">
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                             <div className="space-y-2">
                                <Label htmlFor="username">Username</Label>
                                <Input id="username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="location">Location</Label>
                                <Input id="location" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phoneNumber">Phone Number</Label>
                                <Input id="phoneNumber" value={formData.phoneNumber} onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} />
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium">Reset Password</p>
                                <p className="text-xs text-muted-foreground">Leave fields blank to keep the current password.</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">New Password</Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input id="password" type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="pl-10" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                 <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input id="confirmPassword" type="password" value={formData.confirmPassword} onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} className="pl-10" />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={handleFormClose}>Cancel</Button>
                                <Button type="submit">Save Changes</Button>
                            </DialogFooter>
                        </form>
                    </ScrollArea>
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
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteConsumer} className="bg-destructive hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
