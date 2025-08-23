
"use client";

import { useEffect, useState } from "react";
import { getRecentActivities, Activity } from "@/services/user-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Bell, UserCheck, Trash2, LogIn, FileText, CheckCircle } from "lucide-react";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Badge } from "../ui/badge";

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
                <CardTitle className="text-primary flex items-center gap-2">
                    <Bell /> Activity Feed
                </CardTitle>
                <CardDescription>A real-time log of all system activities.</CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <p>Loading activities...</p>
                ) : (
                    <ul className="space-y-4">
                        {activities.map(activity => (
                            <li key={activity.id} className="flex items-start gap-4">
                                <div className="flex-shrink-0 mt-1">
                                    {getActivityIcon(activity.action)}
                                </div>
                                <div className="flex-grow">
                                    <div className="font-medium text-sm">{activity.user}
                                     <Badge variant="secondary" className="ml-2">{activity.action}</Badge>
                                    </div>
                                    {activity.details && <p className="text-xs text-muted-foreground">{activity.details}</p>}
                                    <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}
