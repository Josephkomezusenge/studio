
"use client";

import { useEffect, useState } from "react";
import { Technician, getTechnicians, addTechnician, updateTechnician, deleteTechnician } from "@/services/technician-data";
import { addActivity } from "@/services/user-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { MoreHorizontal, UserPlus, Trash, Edit, Wrench, Shield, User as UserIcon, Phone, Mail, Eye, EyeOff } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "../ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "../ui/skeleton";
import { Separator } from "../ui/separator";
import { ScrollArea } from "../ui/scroll-area";

export function TechnicianManagement() {
    const [allTechnicians, setAllTechnicians] = useState<Technician[]>([]);
    const [filteredTechnicians, setFilteredTechnicians] = useState<Technician[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTechnician, setEditingTechnician] = useState<Technician | null>(null);
    const [formData, setFormData] = useState({ 
        id: '', 
        name: '', 
        specialization: 'General' as Technician['specialization'], 
        status: 'active' as 'active' | 'inactive',
        email: '',
        phoneNumber: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState('');
    const [filters, setFilters] = useState({ name: '', status: 'all', specialization: 'all' });
    
    useEffect(() => {
        const userString = localStorage.getItem('user');
        if (userString) {
            setCurrentUser(JSON.parse(userString).username);
        }
        loadTechnicians();
    }, []);

    async function loadTechnicians() {
        setLoading(true);
        const technicianList = await getTechnicians();
        setAllTechnicians(technicianList);
        setFilteredTechnicians(technicianList);
        setLoading(false);
    }
    
    useEffect(() => {
        let technicians = allTechnicians;
        if(filters.name) {
            technicians = technicians.filter(t => t.name.toLowerCase().includes(filters.name.toLowerCase()));
        }
        if(filters.status !== 'all') {
            technicians = technicians.filter(t => t.status === filters.status);
        }
        if(filters.specialization !== 'all') {
            technicians = technicians.filter(t => t.specialization === filters.specialization);
        }
        setFilteredTechnicians(technicians);
    }, [filters, allTechnicians]);

    const handleFilterChange = (type: 'name' | 'status' | 'specialization', value: string) => {
        setFilters(prev => ({...prev, [type]: value}));
    }

    const resetFormData = () => {
        setFormData({
            id: '', name: '', specialization: 'General', status: 'active',
            email: '', phoneNumber: '', password: '', confirmPassword: ''
        });
    }

    const handleFormOpen = (technician: Technician | null) => {
        setEditingTechnician(technician);
        if (technician) {
            setFormData({ 
                id: technician.id, 
                name: technician.name, 
                specialization: technician.specialization, 
                status: technician.status,
                email: technician.email || '',
                phoneNumber: technician.phoneNumber || '',
                password: '',
                confirmPassword: ''
            });
        } else {
            resetFormData();
        }
        setIsFormOpen(true);
    };

    const handleFormClose = () => {
        setIsFormOpen(false);
        setEditingTechnician(null);
        resetFormData();
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: 'specialization' | 'status', value: string) => {
        setFormData(prev => ({ ...prev, [name]: value as any }));
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password && formData.password !== formData.confirmPassword) {
            toast({
                title: "Passwords do not match",
                description: "Please ensure the password and confirm password fields are identical.",
                variant: "destructive",
            });
            return;
        }
        
        const technicianPayload: Partial<Technician> = {
            name: formData.name,
            specialization: formData.specialization,
            status: formData.status,
            email: formData.email,
            phoneNumber: formData.phoneNumber,
        };

        if (formData.password) {
            technicianPayload.password = formData.password;
        }

        if (editingTechnician) {
            const updatedTechnician = await updateTechnician(editingTechnician.id, technicianPayload);
            setAllTechnicians(technicians.map(t => (t.id === editingTechnician.id ? updatedTechnician : t)));
            await addActivity({
                user: currentUser,
                action: 'Updated Technician',
                details: `Updated details for technician ${formData.name}`
            });
            toast({ title: "Technician Updated", description: "The technician's details have been updated successfully." });
        } else {
            if (!formData.password) {
                toast({ title: "Password required", description: "Password is required for new technicians.", variant: "destructive" });
                return;
            }
            const newTechnician = await addTechnician(technicianPayload as Omit<Technician, 'id'>);
            setAllTechnicians([...allTechnicians, newTechnician]);
            await addActivity({
                user: currentUser,
                action: 'Added Technician',
                details: `Created new technician ${formData.name}`
            });
            toast({ title: "Technician Added", description: "The new technician has been created." });
        }
        handleFormClose();
    };

    const handleDeleteTechnician = async (technicianId: string, name: string) => {
        await deleteTechnician(technicianId);
        setAllTechnicians(allTechnicians.filter(t => t.id !== technicianId));
        await addActivity({
            user: currentUser,
            action: 'Deleted Technician',
            details: `Removed technician ${name}`
        });
        toast({ title: "Technician Deleted", description: "The technician has been removed from the system.", variant: "destructive" });
    };
    
    const renderSkeleton = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
                <Card key={i}>
                    <CardHeader className="flex-row justify-between items-start">
                        <div className="space-y-2">
                           <Skeleton className="h-6 w-24" />
                           <Skeleton className="h-4 w-16" />
                        </div>
                        <Skeleton className="h-8 w-8" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                       <Skeleton className="h-5 w-20" />
                       <Skeleton className="h-5 w-32" />
                    </CardContent>
                </Card>
            ))}
        </div>
    )

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-primary flex items-center gap-2">
                            <Wrench /> Technician Management
                        </CardTitle>
                        <CardDescription>Manage all field technicians in the system.</CardDescription>
                    </div>
                    <Button onClick={() => handleFormOpen(null)} className="flex items-center gap-2">
                        <UserPlus />
                        Add Technician
                    </Button>
                </div>
                 <div className="mt-4 pt-4 border-t flex items-center gap-4">
                    <Input 
                        placeholder="Filter by name..."
                        value={filters.name}
                        onChange={(e) => handleFilterChange('name', e.target.value)}
                        className="max-w-sm"
                    />
                    <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                    </Select>
                     <Select value={filters.specialization} onValueChange={(value) => handleFilterChange('specialization', value)}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by specialization" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Specializations</SelectItem>
                            <SelectItem value="General">General</SelectItem>
                            <SelectItem value="Metering">Metering</SelectItem>
                            <SelectItem value="Network">Network</SelectItem>
                            <SelectItem value="High-Voltage">High-Voltage</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {loading ? (
                            renderSkeleton()
                        ) : (
                            filteredTechnicians.map(tech => (
                                <Card key={tech.id} className="flex flex-col">
                                    <CardHeader className="flex-row items-start justify-between gap-4">
                                        <div className="grid gap-1">
                                            <div className="text-xl font-bold">{tech.name}</div>
                                            <CardDescription>
                                                <Badge variant={'outline'} className="flex items-center gap-1 w-fit">
                                                    <Wrench size={14} />
                                                    {tech.specialization}
                                                </Badge>
                                            </CardDescription>
                                        </div>

                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button size="icon" variant="ghost">
                                                    <MoreHorizontal />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem onSelect={() => handleFormOpen(tech)}>
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    Edit Technician
                                                </DropdownMenuItem>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-500 px-2 py-1.5 text-sm h-auto relative flex cursor-default select-none items-center rounded-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50">
                                                            <Trash className="mr-2 h-4 w-4" />
                                                            Delete Technician
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                This action cannot be undone. This will permanently delete the technician's record.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDeleteTechnician(tech.id, tech.name)} className="bg-destructive hover:bg-destructive/90">
                                                                Delete
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </CardHeader>
                                    <CardContent className="flex-grow space-y-3 text-sm">
                                        <div>
                                            <strong>Status:</strong>{' '}
                                            <Badge variant={tech.status === 'active' ? 'default' : 'outline'}>
                                                {tech.status.charAt(0).toUpperCase() + tech.status.slice(1)}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Mail size={14} /> {tech.email || 'No email'}
                                        </div>
                                         <div className="flex items-center gap-2 text-muted-foreground">
                                            <Phone size={14} /> {tech.phoneNumber || 'No phone'}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                <Dialog open={isFormOpen} onOpenChange={handleFormClose}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>{editingTechnician ? 'Edit Technician' : 'Add New Technician'}</DialogTitle>
                            <DialogDescription>
                                {editingTechnician ? 'Update the details for this technician.' : 'Fill in the form to create a new technician.'}
                            </DialogDescription>
                        </DialogHeader>
                        <ScrollArea className="max-h-[70vh] pr-6">
                            <form onSubmit={handleFormSubmit} className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Username</Label>
                                    <Input id="name" name="name" value={formData.name} onChange={handleFormChange} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input id="email" name="email" type="email" value={formData.email} onChange={handleFormChange} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phoneNumber">Phone Number</Label>
                                    <Input id="phoneNumber" name="phoneNumber" type="tel" value={formData.phoneNumber} onChange={handleFormChange} required />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="specialization">Specialization</Label>
                                        <Select name="specialization" value={formData.specialization} onValueChange={(value) => handleSelectChange('specialization', value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a specialization" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="General">General</SelectItem>
                                                <SelectItem value="Metering">Metering</SelectItem>
                                                <SelectItem value="Network">Network</SelectItem>
                                                <SelectItem value="High-Voltage">High-Voltage</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="status">Status</Label>
                                        <Select name="status" value={formData.status} onValueChange={(value) => handleSelectChange('status', value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="inactive">Inactive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <Separator />
                                <p className="text-sm text-muted-foreground">
                                    {editingTechnician ? "Set a new password if you want to change the current one." : "Set a secure password for the new technician."}
                                </p>
                                <div className="space-y-2">
                                    <Label htmlFor="password">Password</Label>
                                    <div className="relative">
                                        <Input
                                          id="password"
                                          name="password"
                                          type={showPassword ? "text" : "password"}
                                          placeholder="••••••••"
                                          value={formData.password}
                                          onChange={handleFormChange}
                                          required={!editingTechnician}
                                        />
                                        <button
                                          type="button"
                                          onClick={() => setShowPassword(!showPassword)}
                                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
                                        >
                                          {showPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                          ) : (
                                            <Eye className="h-4 w-4" />
                                          )}
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                                     <div className="relative">
                                        <Input
                                          id="confirmPassword"
                                          name="confirmPassword"
                                          type={showConfirmPassword ? "text" : "password"}
                                          placeholder="••••••••"
                                          value={formData.confirmPassword}
                                          onChange={handleFormChange}
                                          required={!editingTechnician || !!formData.password}
                                        />
                                        <button
                                          type="button"
                                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
                                        >
                                          {showConfirmPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                          ) : (
                                            <Eye className="h-4 w-4" />
                                          )}
                                        </button>
                                    </div>
                                </div>
                                <DialogFooter className="pt-4">
                                    <Button type="button" variant="outline" onClick={handleFormClose}>Cancel</Button>
                                    <Button type="submit">{editingTechnician ? 'Save Changes' : 'Create Technician'}</Button>
                                </DialogFooter>
                            </form>
                        </ScrollArea>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}
