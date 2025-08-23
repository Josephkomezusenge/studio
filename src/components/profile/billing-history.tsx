
"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Wallet, Calendar, Clock, Hash, Zap, CheckCircle, XCircle, Trash2 } from "lucide-react";
import type { BillingHistoryItem } from "@/services/consumer-data";
import { Skeleton } from "../ui/skeleton";
import { Badge } from "../ui/badge";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { format } from "date-fns";
import { Separator } from "../ui/separator";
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
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "../ui/scroll-area";

interface BillingHistoryProps {
    history: BillingHistoryItem[];
    loading: boolean;
    onBillDeleted: () => void;
}

export function BillingHistory({ history, loading, onBillDeleted }: BillingHistoryProps) {
    const { toast } = useToast();

    const handleDownloadInvoice = (item: BillingHistoryItem) => {
        const doc = new jsPDF();

        // Add Header
        doc.setFontSize(22);
        doc.text("Kweza Power Invoice", 14, 22);
        doc.setFontSize(12);
        doc.text(`Transaction ID: ${item.id}`, 14, 32);
        doc.text(`Date: ${format(new Date(item.date), 'PPpp')}`, 14, 38);

        // Add Billing Details
        (doc as any).autoTable({
            startY: 50,
            head: [['Description', 'Details']],
            body: [
                ['Status', item.status],
                ['Amount Paid (RWF)', `RWF ${item.amount.toLocaleString()}`],
                ['Units Purchased (kWh)', `${item.units.toFixed(2)} kWh`],
                ['Meter ID', item.meterId],
                ['Consumer Name', 'John Doe'], // Example consumer name
            ],
            theme: 'striped',
            headStyles: { fillColor: [147, 38, 47] }
        });

        // Add Footer
        const finalY = (doc as any).lastAutoTable.finalY || 100;
        doc.setFontSize(10);
        doc.text("Thank you for your purchase!", 14, finalY + 15);
        doc.text("For support, contact +250 788 385 171.", 14, finalY + 20);

        doc.save(`Invoice-${item.id}.pdf`);
    };

    const handleDeleteBill = async (itemId: string) => {
        // In a real app, this would be a DELETE request to an API endpoint
        toast({
            title: "Action Not Implemented",
            description: "Bill deletion is not available in this demo.",
        });
        // Example of what it could look like:
        // try {
        //     const response = await fetch(`/api/billing/${itemId}`, { method: 'DELETE' });
        //     if (response.ok) {
        //         toast({
        //             title: "Bill Deleted",
        //             description: "The transaction has been removed from your history.",
        //         });
        //         onBillDeleted();
        //     } else {
        //         throw new Error("Failed to delete");
        //     }
        // } catch (error) {
        //      toast({
        //         title: "Error",
        //         description: "Could not delete the bill. Please try again.",
        //         variant: "destructive",
        //     });
        // }
    };
    
    const renderSkeleton = () => (
        <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
                <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-1/2 mt-1" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div className="grid grid-cols-2 gap-4">
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                         </div>
                         <Skeleton className="h-px w-full" />
                         <Skeleton className="h-8 w-full" />
                    </CardContent>
                    <CardFooter className="flex justify-between items-center">
                        <Skeleton className="h-8 w-24 rounded-full" />
                        <Skeleton className="h-10 w-28" />
                    </CardFooter>
                </Card>
            ))}
        </div>
    );

    return (
        <Card>
            <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                    <Wallet />
                    Billing History
                </CardTitle>
                <CardDescription>
                    A record of all your electricity token purchases. You have {history.length} transactions.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? (
                    renderSkeleton()
                ) : history.length > 0 ? (
                    <ScrollArea className="h-[600px] w-full">
                         <div className="space-y-4 pr-4">
                            {history.map((item) => (
                               <Card key={item.id} className="overflow-hidden">
                                 <CardHeader className="flex flex-row items-start bg-muted/50 justify-between gap-4 p-4">
                                   <div className="grid gap-1">
                                        <p className="text-sm font-medium flex items-center gap-2"><Hash /> Transaction ID</p>
                                        <p className="font-mono text-sm text-muted-foreground">{item.id}</p>
                                   </div>
                                    <Badge variant={item.status === 'Completed' ? 'default' : 'destructive'} className="flex items-center gap-1.5">
                                        {item.status === 'Completed' ? <CheckCircle /> : <XCircle />}
                                        {item.status}
                                    </Badge>
                                 </CardHeader>
                                 <CardContent className="p-4 space-y-2">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="text-primary" />
                                            <div>
                                                <p className="font-medium">Date</p>
                                                <p className="text-muted-foreground">{format(new Date(item.date), 'PPP')}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="text-primary" />
                                            <div>
                                                <p className="font-medium">Time</p>
                                                <p className="text-muted-foreground">{format(new Date(item.date), 'p')}</p>
                                            </div>
                                        </div>
                                    </div>
                                     <Separator className="my-2"/>
                                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Wallet className="text-primary" />
                                            <div>
                                                <p className="font-medium">Amount</p>
                                                <p className="text-muted-foreground">RWF {item.amount.toLocaleString()}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Zap className="text-primary" />
                                            <div>
                                                <p className="font-medium">Units Received</p>
                                                <p className="text-muted-foreground">{item.units.toFixed(2)} kWh</p>
                                            </div>
                                        </div>
                                     </div>
                                 </CardContent>
                                <CardFooter className="flex justify-between p-4 bg-muted/50">
                                    <Button variant="outline" size="sm" onClick={() => handleDownloadInvoice(item)}>
                                        <Download className="mr-2"/>
                                        Download Invoice
                                    </Button>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="destructive" size="sm">
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Delete Bill
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone. This will permanently delete this bill
                                                from your history.
                                            </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDeleteBill(item.id)}>
                                                Continue
                                            </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </CardFooter>
                               </Card>
                            ))}
                        </div>
                    </ScrollArea>
                ) : (
                    <div className="text-center p-8 text-muted-foreground rounded-lg border-2 border-dashed">
                        No transactions found. Your purchase history will appear here.
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
