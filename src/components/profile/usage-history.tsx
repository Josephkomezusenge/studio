
"use client";

import { useState } from "react";
import { DateRange } from "react-day-picker";
import { addDays } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDateRangePicker } from "@/components/dashboard/date-range-picker";
import { DailyConsumptionChart } from "./daily-consumption-chart";

export function UsageHistory() {
    const [dateRange, setDateRange] = useState<DateRange | undefined>({
        from: addDays(new Date(), -7),
        to: new Date(),
    });

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex-row items-center justify-between">
                   <div>
                     <CardTitle>Usage History</CardTitle>
                     <CardDescription>Review your past electricity consumption.</CardDescription>
                   </div>
                   <CalendarDateRangePicker date={dateRange} onDateChange={setDateRange} />
                </CardHeader>
                <CardContent>
                    <DailyConsumptionChart dateRange={dateRange} />
                </CardContent>
            </Card>
        </div>
    )
}
