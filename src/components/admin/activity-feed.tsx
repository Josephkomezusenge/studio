
"use client";

import { useEffect, useState } from "react";
import { getRecentActivities, deleteActivity, Activity } from "@/services/user-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Bell, UserCheck, Trash2, LogIn, FileText, CheckCircle } from "lucide-react";
import { Badge } from "../ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { ScrollArea } from "../ui/scroll-area";
import { Skeleton } from "../ui/skeleton";
import { Button } from "../ui/button";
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
import { useToast } from "@/hooks/use-toast";

function getActivityIcon(action: string) {
    if (action.includes('Assigned')) return <UserCheck className="h-4 w-4 text-blue-500" />;
    if (action.includes('Deleted')) return <Trash2 className="h-4 w-4 text-red-500" />;
    if (action.includes('Login')) return <LogIn className="h-4 w-4 text-green-500" />;
    if (action.includes('Resolved')) return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (action.includes('Viewed')) return <FileText className="h-4 w-4 text-gray-500" />;
    return <Bell className="h-4 w-4 text-gray-500" />;
}

export function ActivityFeed() {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    async function loadActivities() {
        setLoading(true);
        const activityList = await getRecentActivities();
        setActivities(activityList);
        setLoading(false);
    }

    useEffect(() => {
        loadActivities();
    }, []);

    const handleDeleteActivity = async (activityId: string) => {
        const result = await deleteActivity(activityId);
        if(result.success) {
            toast({
                title: "Activity Deleted",
                description: "The log entry has been removed.",
            });
            // Refresh the list after deletion
            loadActivities();
        } else {
             toast({
                title: "Error",
                description: "Could not delete the activity log.",
                variant: "destructive",
            });
        }
    };
    
    const renderSkeleton = () => (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {[...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                    <Bell /> Activity Feed
                </CardTitle>
                <CardDescription>A real-time log of all system activities.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[400px] w-full">
                    {loading ? (
                        renderSkeleton()
                    ) : (
                        <Table style={{ minWidth: '650px' }}>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Action</TableHead>
                                    <TableHead>Details</TableHead>
                                    <TableHead>Timestamp</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {activities.map(activity => (
                                    <TableRow key={activity.id}>
                                        <TableCell className="font-medium">{activity.user}</TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="flex items-center gap-1.5 w-fit">
                                                {getActivityIcon(activity.action)}
                                                {activity.action}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">{activity.details || 'N/A'}</TableCell>
                                        <TableCell className="text-muted-foreground">{activity.timestamp}</TableCell>
                                        <TableCell className="text-right">
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            This action cannot be undone. This will permanently delete this activity log.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction
                                                            onClick={() => handleDeleteActivity(activity.id)}
                                                            className="bg-destructive hover:bg-destructive/90"
                                                        >
                                                            Delete
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
