
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bell, AlertTriangle, BatteryWarning, ZapOff, CheckCircle } from "lucide-react";
import type { ConsumerDashboardData } from "@/services/consumer-data";
import { Skeleton } from "../ui/skeleton";
import { format } from "date-fns";

type Notification = {
  id: string;
  type: 'Low Balance' | 'Theft Alert' | 'Outage' | 'Top-up';
  message: string;
  date: string;
};

const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
        case 'Low Balance':
            return <BatteryWarning className="h-5 w-5 text-yellow-500" />;
        case 'Theft Alert':
            return <AlertTriangle className="h-5 w-5 text-red-500" />;
        case 'Outage':
            return <ZapOff className="h-5 w-5 text-blue-500" />;
        case 'Top-up':
            return <CheckCircle className="h-5 w-5 text-green-500" />;
        default:
            return <Bell className="h-5 w-5 text-gray-500" />;
    }
}

export function RecentNotifications() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            try {
                const response = await fetch('/api/consumer-dashboard');
                if (response.ok) {
                    const data: ConsumerDashboardData = await response.json();
                    setNotifications(data.notifications);
                }
            } catch(error) {
                console.error("Failed to fetch notifications", error);
            } finally {
                 setLoading(false);
            }
        }
        loadData();
    }, []);

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Notifications</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="flex items-start gap-4">
                            <Skeleton className="h-6 w-6 rounded-full mt-1" />
                            <div className="flex-grow space-y-2">
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-3 w-1/2" />
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Recent alerts and updates for your account.</CardDescription>
            </CardHeader>
            <CardContent>
                {notifications.length > 0 ? (
                    <ul className="space-y-4">
                        {notifications.map((notification) => (
                            <li key={notification.id} className="flex items-start gap-4">
                                <div className="flex-shrink-0 mt-1">
                                    {getNotificationIcon(notification.type)}
                                </div>
                                <div className="flex-grow">
                                    <p className="font-medium text-sm">{notification.type}</p>
                                    <p className="text-sm text-muted-foreground">{notification.message}</p>
                                    <p className="text-xs text-muted-foreground">{format(new Date(notification.date), 'PPp')}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground text-center">No recent notifications.</p>
                )}
            </CardContent>
        </Card>
    );
}
