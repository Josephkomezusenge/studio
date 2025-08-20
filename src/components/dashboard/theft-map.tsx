"use client"

import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldAlert } from "lucide-react"

const hotspots = [
    { id: 1, name: 'Kacyiru Outage', top: '35%', left: '55%' },
    { id: 2, name: 'Gikondo Anomaly', top: '50%', left: '45%' },
    { id: 3, name: 'Remera Power Dip', top: '45%', left: '68%' },
    { id: 4, name: 'Nyamirambo Surge', top: '65%', left: '30%' },
    { id: 5, name: 'Kimihurura Cluster', top: '42%', left: '58%' },
]

export function TheftMap() {
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Theft Hotspots</CardTitle>
                <CardDescription>
                    Geographical view of areas with high-frequency theft alerts.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="relative w-full h-[450px] rounded-lg overflow-hidden bg-muted">
                    <Image
                        src="https://placehold.co/800x600/e5f8ed/3cb371"
                        alt="Map of Kigali"
                        layout="fill"
                        objectFit="cover"
                        data-ai-hint="map city"
                    />
                    {hotspots.map(spot => (
                        <div
                            key={spot.id}
                            className="absolute transform -translate-x-1/2 -translate-y-1/2"
                            style={{ top: spot.top, left: spot.left }}
                        >
                            <div className="relative group">
                                <ShieldAlert className="h-6 w-6 text-destructive animate-pulse" />
                                <div className="absolute bottom-full mb-2 w-max px-2 py-1 text-xs text-white bg-black rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                                    {spot.name}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
