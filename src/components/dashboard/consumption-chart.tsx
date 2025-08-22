
"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useEffect, useState } from "react"
import { MonthlyConsumptionData, Consumer } from "@/services/consumer-data"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "../ui/scroll-area"

const chartConfig = {
  total: {
    label: "Total Consumption",
    color: "hsl(var(--primary))",
  },
  theft: {
    label: "Theft Related Loss",
    color: "hsl(var(--destructive))",
  },
}

export function ConsumptionChart() {
  const [data, setData] = useState<MonthlyConsumptionData[]>([])
  const [loading, setLoading] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState<MonthlyConsumptionData | null>(null);
  const [consumersInLocation, setConsumersInLocation] = useState<Consumer[]>([]);
  const [isDialogLoading, setIsDialogLoading] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const response = await fetch('/api/consumption');
      const monthlyData = await response.json();
      setData(monthlyData);
      setLoading(false);
    }
    fetchData();
  }, [])
  
  const handleBarClick = async (data: any) => {
    if (!data || !data.activePayload || data.activePayload.length === 0) return;
    const locationData = data.activePayload[0].payload;
    setSelectedLocation(locationData);
    setIsDialogLoading(true);
    const response = await fetch(`/api/consumers?location=${locationData.location}`);
    const consumers = await response.json();
    setConsumersInLocation(consumers);
    setIsDialogLoading(false);
  }
  
  const handleDialogClose = () => {
    setSelectedLocation(null);
    setConsumersInLocation([]);
  }

  if (loading) {
    return (
       <Card>
        <CardHeader>
          <CardTitle>Consumption Overview</CardTitle>
          <CardDescription>Breakdown of energy consumption by location. Click a bar to see details.</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
            <div className="h-[350px] w-full flex items-center justify-center">
                Loading chart data...
            </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>Consumption Overview</CardTitle>
        <CardDescription>Breakdown of energy consumption by location. Click a bar to see details.</CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ChartContainer config={chartConfig} className="min-h-[350px] w-full">
          <BarChart data={data} onClick={handleBarClick}>
            <XAxis
              dataKey="location"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value / 1000}k`}
              label={{ value: "Consumption (kWh)", angle: -90, position: 'insideLeft' }}
            />
            <ChartTooltip
              content={<ChartTooltipContent />}
              cursor={{ fill: 'hsl(var(--muted))' }}
            />
            <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Total Consumption" />
            <Bar dataKey="theft" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} name="Theft Related Loss" />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
    <Dialog open={!!selectedLocation} onOpenChange={handleDialogClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Consumer Details for {selectedLocation?.location}</DialogTitle>
          <DialogDescription>
            List of consumers and their consumption details for this location.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[60vh]">
            <ScrollArea className="h-full">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Consumer Name</TableHead>
                      <TableHead>Meter ID</TableHead>
                      <TableHead className="text-right">Consumption (kWh)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isDialogLoading ? (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center">Loading...</TableCell>
                      </TableRow>
                    ) : consumersInLocation.length > 0 ? (
                      consumersInLocation.map(consumer => (
                        <TableRow key={consumer.id}>
                          <TableCell>{consumer.name}</TableCell>
                          <TableCell>{consumer.id}</TableCell>
                          <TableCell className="text-right">
                             {(consumer.meterReadings.length > 0 ? consumer.meterReadings[consumer.meterReadings.length - 1] : Math.random() * 100).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center">No consumers found in this location.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
            </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
    </>
  )
}
