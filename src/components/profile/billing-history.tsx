
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Download, Wallet } from "lucide-react";
import { getBillingHistory, BillingHistoryItem } from "@/services/consumer-data";
import { Skeleton } from "../ui/skeleton";
import { Badge } from "../ui/badge";

export function BillingHistory() {
    const [history, setHistory] = useState<BillingHistoryItem[]>([]);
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

    const handleDownloadInvoice = (id: string) => {
        alert(`Downloading invoice for transaction ${id}...`);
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
                                <TableHead>Date</TableHead>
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
                            <TableHead>Date</TableHead>
                            <TableHead>Amount (RWF)</TableHead>
                            <TableHead>Units (kWh)</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Invoice</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {history.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-mono">{item.id}</TableCell>
                                <TableCell>{item.date}</TableCell>
                                <TableCell>{item.amount.toLocaleString()}</TableCell>
                                <TableCell>{item.units.toFixed(2)}</TableCell>
                                <TableCell>
                                    <Badge variant={item.status === 'Completed' ? 'default' : 'destructive'}>
                                        {item.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => handleDownloadInvoice(item.id)}>
                                        <Download className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
