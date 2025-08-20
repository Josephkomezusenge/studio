
"use client";

import { ConsumptionChart } from "../dashboard/consumption-chart";
import { IncidentTypeDistribution } from './incident-type-distribution';
import { ResolutionTimeChart } from './resolution-time-chart';
import { TechnicianPerformance } from './technician-performance';
import { TechnicianPerformanceChart } from "./technician-performance-chart";

export function AnalyticsContent() {
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-primary">
                Analytics Overview
            </h1>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <ResolutionTimeChart />
                <IncidentTypeDistribution />
            </div>
            <div className="grid grid-cols-1 gap-6">
                <ConsumptionChart />
            </div>
             <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <TechnicianPerformance />
                <TechnicianPerformanceChart />
            </div>
        </div>
    )
}
