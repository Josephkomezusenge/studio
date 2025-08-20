
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "../ui/skeleton";
import { getConsumerDashboardData } from "@/services/consumer-data";
import { useToast } from "@/hooks/use-toast";
import { Bolt, PlusCircle } from "lucide-react";

export function BalanceCard() {
    const [balance, setBalance] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [isBuying, setIsBuying] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            const data = await getConsumerDashboardData();
            setBalance(data.balance);
            setLoading(false);
        }
        loadData();
    }, []);

    const handleBuyToken = () => {
        setIsBuying(true);
        
        toast({
            title: "Processing Mobile Money Payment",
            description: "A USSD prompt has been sent to your registered phone number. Please confirm the payment to complete your purchase.",
        });

        // Simulate mobile money confirmation delay
        setTimeout(() => {
            const boughtAmount = 20; // Simulate buying 20 kWh
            setBalance(prev => (prev || 0) + boughtAmount);
            toast({
                title: "Purchase Successful & Meter Recharged",
                description: `Your payment was confirmed. ${boughtAmount} kWh has been automatically credited to your meter. New balance: ${(balance || 0) + boughtAmount} kWh.`,
            });
            setIsBuying(false);
        }, 3000); // 3-second delay for simulation
    }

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
                 <Button onClick={handleBuyToken} disabled={isBuying}>
                    <PlusCircle className="mr-2"/>
                    {isBuying ? 'Processing Payment...' : 'Buy Token'}
                </Button>
            </CardFooter>
        </Card>
    )
}
