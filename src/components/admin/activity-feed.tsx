
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { getRecentActivities, Activity } from "@/services/user-data";
import { Skeleton } from "../ui/skeleton";
import { ScrollArea } from "../ui/scroll-area";
import { Activity as ActivityIcon, User, Edit, Trash, LogIn, FileText, CheckCircle } from 'lucide-react';
import { Badge } from "../ui/badge";

const actionIcons: { [key: string]: React.ReactNode } = {
    "User Login": <LogIn className="h-4 w-4" />,
    "Assigned Technician": <User className="h-4 w-4" />,
    "Updated Status": <Edit className="h-4 w-4" />,
    "Viewed Report": <FileText className="h-4 w-4" />,
    "Deleted Dispatch User": <Trash className="h-4 w-4" />,
    "Resolved Incident": <CheckCircle className="h-4 w-4" />,
}

const actionColors: { [key: string]: string } = {
    "User Login": "bg-blue-500/20 text-blue-700 dark:text-blue-300",
    "Assigned Technician": "bg-purple-500/20 text-purple-700 dark:text-purple-300",
    "Updated Status": "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300",
    "Viewed Report": "bg-gray-500/20 text-gray-700 dark:text-gray-300",
    "Deleted Dispatch User": "bg-red-500/20 text-red-700 dark:text-red-300",
    "Resolved Incident": "bg-green-500/20 text-green-700 dark:text-green-300",
}


export function ActivityFeed() {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadActivities() {
            setLoading(true);
            const activityList = await getRecentActivities();
            setActivities(activityList);
            setLoading(false);
        }
        loadActivities();
    }, []);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ActivityIcon />
                    Activity Feed
                </CardTitle>
                <CardDescription>A live feed of actions taken by REG Dispatch.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[450px] pr-4">
                    {loading ? (
                        <div className="space-y-4">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="flex items-center space-x-4">
                                    <Skeleton className="h-10 w-10 rounded-full" />
                                    <div className="space-y-2">
                                        <Skeleton className="h-4 w-[200px]" />
                                        <Skeleton className="h-3 w-[150px]" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-6">
                           {activities.map(activity => (
                               <div key={activity.id} className="flex gap-4">
                                 <div className={`mt-1 flex h-8 w-8 items-center justify-center rounded-full ${actionColors[activity.action] || 'bg-gray-500/20'}`}>
                                    {actionIcons[activity.action] || <ActivityIcon />}
                                 </div>
                                 <div className="flex-grow">
                                    <p className="text-sm font-medium">
                                        <span className="font-bold">{activity.user}</span> {activity.action.toLowerCase()}
                                    </p>
                                    {activity.details && <p className="text-sm text-muted-foreground">{activity.details}</p>}
                                    <p className="text-xs text-muted-foreground pt-1">{activity.timestamp}</p>
                                 </div>
                               </div>
                           ))}
                        </div>
                    )}
                </ScrollArea>
            </CardContent>
        </Card>
    );
}

    