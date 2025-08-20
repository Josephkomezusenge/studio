
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "../ui/skeleton";
import { getConsumerDashboardData, addBillingHistoryItem } from "@/services/consumer-data";
import { useToast } from "@/hooks/use-toast";
import { Bolt, PlusCircle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

type PurchaseStep = 'amount' | 'confirm' | 'password' | 'done';

export function BalanceCard() {
    const [balance, setBalance] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [isBuying, setIsBuying] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [purchaseStep, setPurchaseStep] = useState<PurchaseStep>('amount');
    const [purchaseAmount, setPurchaseAmount] = useState<string>('');
    const { toast } = useToast();

    const METER_NUMBER = "CON-001"; // Hardcoded for this example

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            const data = await getConsumerDashboardData();
            setBalance(data.balance);
            setLoading(false);
        }
        loadData();
    }, []);

    const resetPurchaseFlow = () => {
        setIsDialogOpen(false);
        setPurchaseStep('amount');
        setPurchaseAmount('');
        setIsBuying(false);
    }

    const handleBuyToken = () => {
        if (purchaseStep === 'amount') {
            if (Number(purchaseAmount) > 0) {
                setPurchaseStep('confirm');
            } else {
                toast({
                    title: "Invalid Amount",
                    description: "Please enter a valid amount to purchase.",
                    variant: "destructive"
                });
            }
        } else if (purchaseStep === 'confirm') {
            setPurchaseStep('password');
        } else if (purchaseStep === 'password') {
            setIsBuying(true);
            // Simulate API call and mobile money processing
            setTimeout(() => {
                const amountInRwf = Number(purchaseAmount);
                
                const currentDate = new Date();
                const dayOfMonth = currentDate.getDate();
                
                let unitsBought = 0;
                let pricePerKwh = 0;

                if (dayOfMonth >= 1 && dayOfMonth <= 14) {
                    // 2 kWh = 204.0816326531 RWF => 1 kWh = 102.04081632655 RWF
                    pricePerKwh = 204.0816326531 / 2;
                    unitsBought = amountInRwf / pricePerKwh;
                } else {
                    // 1 kWh = 204.0816326531 RWF
                    pricePerKwh = 204.0816326531;
                    unitsBought = amountInRwf / pricePerKwh;
                }
                
                setBalance(prev => (prev || 0) + unitsBought);

                // Add to billing history
                addBillingHistoryItem({ amount: amountInRwf, status: 'Completed' });
                
                toast({
                    title: "Purchase Successful & Meter Recharged",
                    description: `Your payment of RWF ${amountInRwf.toLocaleString()} was confirmed. ${unitsBought.toFixed(2)} kWh has been automatically credited to your meter. (Rate: ${pricePerKwh.toFixed(2)} RWF/kWh)`,
                });
                resetPurchaseFlow();
            }, 2000);
        }
    }

    const renderDialogContent = () => {
        switch (purchaseStep) {
            case 'amount':
                return (
                    <>
                        <DialogHeader>
                            <DialogTitle>Buy Electricity Token</DialogTitle>
                            <DialogDescription>Enter the amount you want to spend. Your meter will be recharged automatically.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-2">
                            <Label htmlFor="amount">Amount (RWF)</Label>
                            <Input 
                                id="amount"
                                type="number"
                                value={purchaseAmount}
                                onChange={(e) => setPurchaseAmount(e.target.value)}
                                placeholder="e.g., 5000" 
                            />
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={resetPurchaseFlow}>Cancel</Button>
                            <Button onClick={handleBuyToken}>Next</Button>
                        </DialogFooter>
                    </>
                );
            case 'confirm':
                 return (
                    <>
                        <DialogHeader>
                            <DialogTitle>Confirm Purchase</DialogTitle>
                            <DialogDescription>Confirm the USSD code to proceed with the payment on your mobile phone.</DialogDescription>
                        </DialogHeader>
                        <div className="p-4 my-4 bg-muted rounded-md font-mono text-center">
                            *182*2*1*{METER_NUMBER}*{purchaseAmount}#
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setPurchaseStep('amount')}>Back</Button>
                            <Button onClick={handleBuyToken}>Send</Button>
                        </DialogFooter>
                    </>
                );
             case 'password':
                 return (
                    <>
                        <DialogHeader>
                            <DialogTitle>Enter MoMo PIN</DialogTitle>
                            <DialogDescription>Enter your Mobile Money PIN to authorize the payment of RWF {Number(purchaseAmount).toLocaleString()}.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-2">
                            <Label htmlFor="pin">MoMo PIN</Label>
                            <Input id="pin" type="password" placeholder="••••" />
                        </div>
                        <DialogFooter>
                             <Button variant="outline" onClick={() => setPurchaseStep('confirm')}>Back</Button>
                             <Button onClick={handleBuyToken} disabled={isBuying}>
                                {isBuying ? 'Processing...' : 'Confirm Payment'}
                             </Button>
                        </DialogFooter>
                    </>
                );
            default:
                return null;
        }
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
                 <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                         <Button>
                            <PlusCircle className="mr-2"/>
                            Buy Token
                        </Button>
                    </DialogTrigger>
                    <DialogContent onInteractOutside={(e) => e.preventDefault()}>
                        {renderDialogContent()}
                    </DialogContent>
                </Dialog>
            </CardFooter>
        </Card>
    )
}
