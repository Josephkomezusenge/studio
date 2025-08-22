
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "../ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Bolt, PlusCircle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

type PurchaseStep = 'amount' | 'confirm' | 'password' | 'done';

interface BalanceCardProps {
    onPurchaseSuccess: () => void;
    initialBalance: number | null;
    loading: boolean;
}

export function BalanceCard({ onPurchaseSuccess, initialBalance, loading: initialLoading }: BalanceCardProps) {
    const [balance, setBalance] = useState<number | null>(initialBalance);
    const [loading, setLoading] = useState(initialLoading);
    const [isBuying, setIsBuying] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [purchaseStep, setPurchaseStep] = useState<PurchaseStep>('amount');
    const [purchaseAmount, setPurchaseAmount] = useState<string>('');
    const [momoPin, setMomoPin] = useState<string>('');
    const { toast } = useToast();
    const [meterId, setMeterId] = useState('');

    useEffect(() => {
        const userString = localStorage.getItem('user');
        if (userString) {
            const user = JSON.parse(userString);
            setMeterId(user.meterId || 'N/A');
        }
    }, [])

    useEffect(() => {
        setBalance(initialBalance);
        setLoading(initialLoading);
    }, [initialBalance, initialLoading]);


    const resetPurchaseFlow = () => {
        setIsDialogOpen(false);
        setPurchaseStep('amount');
        setPurchaseAmount('');
        setMomoPin('');
        setIsBuying(false);
    }

    const handleBuyToken = async () => {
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
            
            try {
                const response = await fetch('/api/billing', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        amount: Number(purchaseAmount),
                        status: 'Completed',
                        meterId: meterId,
                    }),
                });

                if (response.ok) {
                    const newBill = await response.json();
                     toast({
                        title: "Purchase Successful!",
                        description: `Token ${newBill.id} generated. ${newBill.units.toFixed(2)} kWh credited.`,
                        duration: 9000,
                    });
                    onPurchaseSuccess();
                    resetPurchaseFlow();
                } else {
                     throw new Error('Purchase failed');
                }

            } catch (error) {
                 toast({
                    title: "Purchase Failed",
                    description: "Could not complete the purchase. Please try again.",
                    variant: "destructive"
                });
                setIsBuying(false);
            }
        }
    };

    const handleBuyTokenClick = () => {
        setIsDialogOpen(true);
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
                            *182*2*1*{meterId}*{purchaseAmount}#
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
                            <Input id="pin" type="password" placeholder="••••" value={momoPin} onChange={(e) => setMomoPin(e.target.value)} />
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
    };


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
                 <Dialog open={isDialogOpen} onOpenChange={(isOpen) => { if (!isOpen && !isBuying) resetPurchaseFlow(); else if(isOpen) setIsDialogOpen(true);}}>
                    <DialogTrigger asChild>
                         <Button onClick={handleBuyTokenClick}>
                            <PlusCircle className="mr-2"/>
                            Buy Token
                        </Button>
                    </DialogTrigger>
                    <DialogContent onInteractOutside={(e) => { if(isBuying) e.preventDefault();}}>
                        {renderDialogContent()}
                    </DialogContent>
                </Dialog>
            </CardFooter>
        </Card>
    );
}
