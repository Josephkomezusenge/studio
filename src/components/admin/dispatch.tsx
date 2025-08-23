
"use client";

import { useEffect, useState } from "react";
import { User, addUser, updateUser, deleteUser, addActivity, Activity, getUserActivityReport, UserActivityReport, getUsers } from "@/services/user-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { MoreHorizontal, UserPlus, Trash, Edit, UserCog, Shield, User as UserIcon, Activity as ActivityIcon, Bell, UserCheck, LogIn, FileText, CheckCircle, PieChart, Target, Check } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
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
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Separator } from "../ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";

function getActivityIcon(action: string) {
    if (action.includes('Assigned')) return <UserCheck className="h-4 w-4 text-blue-500" />;
    if (action.includes('Deleted')) return <Trash className="h-4 w-4 text-red-500" />;
    if (action.includes('Login')) return <LogIn className="h-4 w-4 text-green-500" />;
    if (action.includes('Resolved')) return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (action.includes('Viewed')) return <FileText className="h-4 w-4 text-gray-500" />;
    return <Bell className="h-4 w-4 text-gray-500" />;
}

export function DispatchManagement() {
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isActivityLogOpen, setIsActivityLogOpen] = useState(false);
    const [selectedUserForActivity, setSelectedUserForActivity] = useState<User | null>(null);
    const [userActivityReport, setUserActivityReport] = useState<UserActivityReport | null>(null);
    const [activityLoading, setActivityLoading] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState({ id: '', username: '', password: '', role: 'dispatch' as 'dispatch' | 'admin', status: 'active' as 'active' | 'inactive' });
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState('');
    const [filters, setFilters] = useState({ name: '', status: 'all' });
    
    useEffect(() => {
        const userString = localStorage.getItem('user');
        if (userString) {
            setCurrentUser(JSON.parse(userString).username);
        }
        loadUsers();
    }, []);
    
    async function loadUsers() {
        setLoading(true);
        const userList = await getUsers();
        const dispatchUsers = userList.filter(u => u.role === 'dispatch');
        setAllUsers(dispatchUsers);
        setFilteredUsers(dispatchUsers);
        setLoading(false);
    }
    
    useEffect(() => {
        let users = allUsers;
        if (filters.name) {
            users = users.filter(u => u.username.toLowerCase().includes(filters.name.toLowerCase()));
        }
        if (filters.status !== 'all') {
            users = users.filter(u => u.status === filters.status);
        }
        setFilteredUsers(users);
    }, [filters, allUsers]);

    const handleFilterChange = (type: 'name' | 'status', value: string) => {
        setFilters(prev => ({...prev, [type]: value}));
    }

    const handleFormOpen = (user: User | null) => {
        setEditingUser(user);
        if (user) {
            setFormData({ id: user.id, username: user.username, password: '', role: user.role, status: user.status });
        } else {
            setFormData({ id: '', username: '', password: '', role: 'dispatch', status: 'active' });
        }
        setIsFormOpen(true);
    };

    const handleFormClose = () => {
        setIsFormOpen(false);
        setEditingUser(null);
        setFormData({ id: '', username: '', password: '', role: 'dispatch', status: 'active' });
    };
    
    const handleActivityLogOpen = async (user: User) => {
        setSelectedUserForActivity(user);
        setIsActivityLogOpen(true);
        setActivityLoading(true);
        const report = await getUserActivityReport(user.username);
        setUserActivityReport(report);
        setActivityLoading(false);
    }
    
    const handleActivityLogClose = () => {
        setIsActivityLogOpen(false);
        setSelectedUserForActivity(null);
        setUserActivityReport(null);
    }

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: 'role' | 'status', value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (editingUser) {
            const updatedUser = await updateUser(editingUser.id, { username: formData.username, role: formData.role, status: formData.status, password: formData.password });
            setAllUsers(users => users.map(u => (u.id === editingUser.id ? updatedUser : u)));
            await addActivity({
                user: currentUser,
                action: 'Updated Dispatch User',
                details: `Updated details for ${formData.username}`
            });
            toast({ title: "Dispatch User Updated", description: "The REG Dispatch user details have been updated successfully." });
        } else {
            const newUser = await addUser({ username: formData.username, password: formData.password, role: formData.role, status: formData.status });
            setAllUsers(users => [...users, newUser]);
            await addActivity({
                user: currentUser,
                action: 'Added Dispatch User',
                details: `Created new user ${formData.username}`
            });
            toast({ title: "Dispatch User Added", description: "The new REG Dispatch user has been created." });
        }
        handleFormClose();
    };

    const handleDeleteUser = async (userId: string, username: string) => {
        await deleteUser(userId, username);
        setAllUsers(users => users.filter(u => u.id !== userId));
        await addActivity({
            user: currentUser,
            action: 'Deleted Dispatch User',
            details: `Removed user ${username}`
        });
        toast({ title: "Dispatch User Deleted", description: "The REG Dispatch user has been removed from the system.", variant: "destructive" });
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
                            <UserCog /> REG Dispatch Management
                        </CardTitle>
                        <CardDescription>Manage all REG dispatch accounts in the system.</CardDescription>
                    </div>
                    <Button onClick={() => handleFormOpen(null)} className="flex items-center gap-2">
                        <UserPlus />
                        Add Dispatch User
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
                </div>
            </CardHeader>
            <CardContent>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        renderSkeleton()
                    ) : (
                        filteredUsers.map(user => (
                            <Card key={user.id} className="flex flex-col">
                                <CardHeader className="flex-row items-start justify-between gap-4">
                                     <div className="grid gap-1">
                                        <div className="text-xl font-bold">{user.username}</div>
                                        <CardDescription>
                                             <Badge variant={user.role === 'admin' ? 'destructive' : 'secondary'} className="flex items-center gap-1 w-fit">
                                                <UserIcon size={14} />
                                                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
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
                                            <DropdownMenuItem onSelect={() => handleFormOpen(user)}>
                                                <Edit className="mr-2 h-4 w-4" />
                                                Edit User
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onSelect={() => handleActivityLogOpen(user)}>
                                                <ActivityIcon className="mr-2 h-4 w-4" />
                                                View Activity & Report
                                            </DropdownMenuItem>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-500 px-2 py-1.5 text-sm h-auto relative flex cursor-default select-none items-center rounded-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50">
                                                        <Trash className="mr-2 h-4 w-4" />
                                                        Delete User
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            This action cannot be undone. This will permanently delete the REG Dispatch account.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteUser(user.id, user.username)} className="bg-destructive hover:bg-destructive/90">
                                                            Delete
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </CardHeader>
                                <CardContent className="flex-grow space-y-2 text-sm">
                                    <div>
                                        <strong>Status:</strong>{' '}
                                        <Badge variant={user.status === 'active' ? 'default' : 'outline'}>
                                            {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                                        </Badge>
                                    </div>
                                     <div>
                                        <strong>Last Login:</strong>{' '}
                                        <span className="text-muted-foreground">{user.lastLogin}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
                <Dialog open={isFormOpen} onOpenChange={handleFormClose}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingUser ? 'Edit REG Dispatch User' : 'Add New REG Dispatch User'}</DialogTitle>
                            <DialogDescription>
                                {editingUser ? 'Update the details for this dispatch user.' : 'Fill in the form to create a new REG dispatch account.'}
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="username">Username</Label>
                                <Input id="username" name="username" value={formData.username} onChange={handleFormChange} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <Input id="password" name="password" type="password" placeholder={editingUser ? "Leave blank to keep current password" : "Enter a secure password"} onChange={handleFormChange} required={!editingUser} />
                            </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="role">Role</Label>
                                    <Select name="role" value={formData.role} onValueChange={(value) => handleSelectChange('role', value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="dispatch">Dispatch</SelectItem>
                                            <SelectItem value="admin">Admin</SelectItem>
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
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={handleFormClose}>Cancel</Button>
                                <Button type="submit">{editingUser ? 'Save Changes' : 'Create User'}</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
                
                <Dialog open={isActivityLogOpen} onOpenChange={handleActivityLogClose}>
                    <DialogContent className="max-w-4xl">
                        <DialogHeader>
                            <DialogTitle>Activity Report for {selectedUserForActivity?.username}</DialogTitle>
                            <DialogDescription>
                                A summary of this user's key activities and a detailed log of their recent actions.
                            </DialogDescription>
                        </DialogHeader>
                        {activityLoading || !userActivityReport ? (
                            <div className="flex items-center justify-center h-64">
                                <p>Loading report...</p>
                            </div>
                        ) : (
                             <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-6">
                                <div>
                                    <h3 className="font-semibold mb-4 text-lg">Reporting</h3>
                                    <div className="space-y-4 rounded-lg border p-4">
                                        <div className="flex items-center gap-4">
                                            <PieChart className="h-6 w-6 text-primary" />
                                            <div>
                                                <p className="text-sm text-muted-foreground">Total Activities</p>
                                                <p className="text-2xl font-bold">{userActivityReport.totalActivities}</p>
                                            </div>
                                        </div>
                                         <Separator />
                                         <div className="flex items-center gap-4">
                                            <Target className="h-6 w-6 text-primary" />
                                            <div>
                                                <p className="text-sm text-muted-foreground">Incidents Handled</p>
                                                <p className="text-2xl font-bold">{userActivityReport.incidentsHandled}</p>
                                            </div>
                                        </div>
                                        <Separator />
                                        <div className="flex items-center gap-4">
                                            <UserCheck className="h-6 w-6 text-primary" />
                                            <div>
                                                <p className="text-sm text-muted-foreground">Technicians Assigned</p>
                                                <p className="text-2xl font-bold">{userActivityReport.techniciansAssigned}</p>
                                            </div>
                                        </div>
                                         <Separator />
                                        <div className="flex items-center gap-4">
                                            <Check className="h-6 w-6 text-primary" />
                                            <div>
                                                <p className="text-sm text-muted-foreground">Cases Resolved</p>
                                                <p className="text-2xl font-bold">{userActivityReport.casesResolved}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-4 text-lg">Detailed Log</h3>
                                    <div className="max-h-[60vh] overflow-y-auto pr-4 border rounded-lg p-4">
                                        <ul className="space-y-4">
                                            {userActivityReport.activities.length > 0 ? (
                                                userActivityReport.activities.map(activity => (
                                                    <li key={activity.id} className="flex items-start gap-4">
                                                        <div className="flex-shrink-0 mt-1">
                                                            {getActivityIcon(activity.action)}
                                                        </div>
                                                        <div className="flex-grow">
                                                            <div>
                                                                <span className="font-medium text-sm">{activity.user}</span>
                                                                <Badge variant="secondary" className="ml-2">{activity.action}</Badge>
                                                            </div>
                                                            {activity.details && <p className="text-xs text-muted-foreground">{activity.details}</p>}
                                                            <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                                                        </div>
                                                    </li>
                                                ))
                                            ) : (
                                              <p className="text-sm text-muted-foreground text-center py-8">No activities found for this user.</p>
                                            )}
                                        </ul>
                                    </div>
                                </div>
                             </div>
                        )}
                         <DialogFooter>
                            <Button type="button" variant="outline" onClick={handleActivityLogClose}>Close</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}
