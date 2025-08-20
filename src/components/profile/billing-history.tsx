
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Download, Wallet } from "lucide-react";
import { getBillingHistory, BillingHistoryItem } from "@/services/consumer-data";
import { Skeleton } from "../ui/skeleton";
import { Badge } from "../ui/badge";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";

interface BillingHistoryProps {
    dateRange?: DateRange;
}

export function BillingHistory({ dateRange }: BillingHistoryProps) {
    const [history, setHistory] = useState<BillingHistoryItem[]>([]);
    const [filteredHistory, setFilteredHistory] = useState<BillingHistoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            const data = await getBillingHistory();
            setHistory(data);
            setLoading(false);
        }
        loadData();
    }, []);
    
    useEffect(() => {
        if (dateRange?.from && dateRange?.to) {
            const filtered = history.filter(item => {
                const itemDate = new Date(item.date);
                return itemDate >= dateRange.from! && itemDate <= dateRange.to!;
            });
            setFilteredHistory(filtered);
        } else {
            setFilteredHistory(history);
        }
    }, [dateRange, history]);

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
                ['Meter ID', 'CON-001'], // Example meter ID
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

    if(loading) {
        return (
            <Card>
                <CardHeader>
                     <CardTitle className="flex items-center gap-2">
                        <Wallet />
                        Billing History
                    </CardTitle>
                    <CardDescription>A record of all your electricity token purchases.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Transaction ID</TableHead>
                                <TableHead>Date & Time</TableHead>
                                <TableHead>Amount (RWF)</TableHead>
                                <TableHead>Units (kWh)</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Invoice</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[...Array(5)].map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-8 w-8 rounded-full" /></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                    <Wallet />
                    Billing History
                </CardTitle>
                <CardDescription>A record of all your electricity token purchases.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Transaction ID</TableHead>
                            <TableHead>Date & Time</TableHead>
                            <TableHead>Amount (RWF)</TableHead>
                            <TableHead>Units (kWh)</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Invoice</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredHistory.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-mono">{item.id}</TableCell>
                                <TableCell>{format(new Date(item.date), 'PPpp')}</TableCell>
                                <TableCell>{item.amount.toLocaleString()}</TableCell>
                                <TableCell>{item.units.toFixed(2)}</TableCell>
                                <TableCell>
                                    <Badge variant={item.status === 'Completed' ? 'default' : 'destructive'}>
                                        {item.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => handleDownloadInvoice(item)}>
                                        <Download className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                 {filteredHistory.length === 0 && (
                    <div className="text-center p-8 text-muted-foreground">
                        No transactions found for the selected date range.
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
