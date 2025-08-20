
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "../ui/skeleton";
import { getConsumerDashboardData } from "@/services/consumer-data";
import { Bolt, PlusCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function BalanceDisplay() {
    const [balance, setBalance] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const reloadBalance = async () => {
        setLoading(true);
        const data = await getConsumerDashboardData();
        setBalance(data.balance);
        setLoading(false);
    }

    useEffect(() => {
        reloadBalance();
        
        // Add an event listener to refetch data when the window gets focus
        // This helps to update the balance when navigating back to the page
        window.addEventListener('focus', reloadBalance);

        // Cleanup the event listener when the component unmounts
        return () => {
            window.removeEventListener('focus', reloadBalance);
        };
    }, []);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Bolt />
                    Current Balance
                </CardTitle>
                <CardDescription>Your available electricity units.</CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <Skeleton className="h-16 w-1/2" />
                ) : (
                    <div className="text-5xl font-bold text-primary">
                        {balance?.toFixed(2)} <span className="text-2xl text-muted-foreground">kWh</span>
                    </div>
                )}
                 {balance !== null && balance < 10 && (
                    <Badge variant="destructive" className="mt-2">Low Balance</Badge>
                )}
            </CardContent>
            <CardFooter>
                 <Button onClick={() => router.push('/billing')}>
                    <PlusCircle className="mr-2"/>
                    Buy Token
                </Button>
            </CardFooter>
        </Card>
    );
}
