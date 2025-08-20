
"use client"

import { Pie, PieChart } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"

const chartData = [
  { type: "Meter Tampering", value: 275, fill: "hsl(var(--chart-1))" },
  { type: "Bypass", value: 200, fill: "hsl(var(--chart-2))" },
  { type: "Anomaly", value: 287, fill: "hsl(var(--chart-3))" },
  { type: "Outage", value: 173, fill: "hsl(var(--chart-4))" },
  { type: "Other", value: 190, fill: "hsl(var(--chart-5))" },
]

const chartConfig = {
  value: {
    label: "Incidents",
  },
  "Meter Tampering": {
    label: "Meter Tampering",
    color: "hsl(var(--chart-1))",
  },
  "Bypass": {
    label: "Bypass",
    color: "hsl(var(--chart-2))",
  },
  "Anomaly": {
    label: "Anomaly",
    color: "hsl(var(--chart-3))",
  },
  "Outage": {
    label: "Outage",
    color: "hsl(var(--chart-4))",
  },
  "Other": {
    label: "Other",
    color: "hsl(var(--chart-5))",
  },
}

export function IncidentTypeDistribution() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Incident Type Distribution</CardTitle>
        <CardDescription>Breakdown of incidents by reported type.</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-center">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square min-h-[200px] w-full max-w-[300px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="type"
              innerRadius={60}
            />
             <ChartLegend
              content={<ChartLegendContent nameKey="type" />}
              className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
            />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
