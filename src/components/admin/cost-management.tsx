
"use client";

import { useEffect, useState } from "react";
import { DateRange } from "react-day-picker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Tag, CalendarIcon, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "../ui/skeleton";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Calendar } from "../ui/calendar";
import { cn } from "@/lib/utils";
import { format, addDays } from "date-fns";
import type { CostSettings } from "@/services/cost-data";
import { Separator } from "../ui/separator";

interface CostManagementProps {
    title: string;
    description: string;
}

export function CostManagement({ title, description }: CostManagementProps) {
    const [settings, setSettings] = useState<CostSettings>({
        basePrice: 0,
        promo: {
            price: 0,
            startDate: null,
            endDate: null,
        }
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [promoDate, setPromoDate] = useState<DateRange | undefined>(undefined);

    const { toast } = useToast();

    useEffect(() => {
        async function fetchSettings() {
            setLoading(true);
            const response = await fetch('/api/cost-settings');
            if(response.ok) {
                const data = await response.json();
                setSettings(data);
                if (data.promo.startDate && data.promo.endDate) {
                    setPromoDate({
                        from: new Date(data.promo.startDate),
                        to: new Date(data.promo.endDate)
                    });
                }
            }
            setLoading(false);
        }
        fetchSettings();
    }, []);

    useEffect(() => {
        setSettings(prev => ({
            ...prev,
            promo: {
                ...prev.promo,
                startDate: promoDate?.from?.toISOString() ?? null,
                endDate: promoDate?.to?.toISOString() ?? null,
            }
        }));
    }, [promoDate])

    const handlePriceChange = (type: 'base' | 'promo', value: string) => {
        const price = Number(value);
        if (type === 'base') {
            setSettings(prev => ({...prev, basePrice: price}));
        } else {
            setSettings(prev => ({...prev, promo: {...prev.promo, price: price}}))
        }
    }

    const handleSaveSettings = async () => {
        setSaving(true);
        try {
            const response = await fetch('/api/cost-settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings),
            });

            if(response.ok) {
                toast({
                    title: "Settings Saved",
                    description: "The new electricity cost settings have been applied."
                })
            } else {
                throw new Error("Failed to save settings");
            }
        } catch (error) {
            toast({
                title: "Error",
                description: "Could not save the cost settings.",
                variant: 'destructive',
            })
        } finally {
            setSaving(false);
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Tag /> {title}
                </CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div>
                            <Label htmlFor="basePrice">Standard Price (RWF per kWh)</Label>
                            <Input
                                id="basePrice"
                                type="number"
                                value={settings.basePrice}
                                onChange={(e) => handlePriceChange('base', e.target.value)}
                                placeholder="e.g., 249.1"
                            />
                        </div>
                        <Separator />
                         <div>
                            <h4 className="font-medium text-lg">Promotional Pricing</h4>
                            <p className="text-sm text-muted-foreground">Set a special price for a specific period.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label htmlFor="promoPrice">Promotional Price (RWF per kWh)</Label>
                                <Input
                                    id="promoPrice"
                                    type="number"
                                    value={settings.promo.price}
                                    onChange={(e) => handlePriceChange('promo', e.target.value)}
                                    placeholder="e.g., 124.55"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="promoDate">Promotional Date Range</Label>
                                 <Popover>
                                    <PopoverTrigger asChild>
                                    <Button
                                        id="promoDate"
                                        variant={"outline"}
                                        className={cn(
                                        "w-full justify-start text-left font-normal",
                                        !promoDate && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {promoDate?.from ? (
                                        promoDate.to ? (
                                            <>
                                            {format(promoDate.from, "LLL dd, y")} -{" "}
                                            {format(promoDate.to, "LLL dd, y")}
                                            </>
                                        ) : (
                                            format(promoDate.from, "LLL dd, y")
                                        )
                                        ) : (
                                        <span>Pick a date range</span>
                                        )}
                                    </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        initialFocus
                                        mode="range"
                                        defaultMonth={promoDate?.from}
                                        selected={promoDate}
                                        onSelect={setPromoDate}
                                        numberOfMonths={2}
                                    />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>
                         <Button onClick={handleSaveSettings} disabled={saving}>
                            <Save className="mr-2 h-4 w-4" />
                            {saving ? 'Saving...' : 'Save Settings'}
                         </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
