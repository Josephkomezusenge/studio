
"use client"

import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldAlert } from "lucide-react"
import { TheftHotspot } from "@/services/consumer-data"
import { useEffect, useState } from "react"
import { Skeleton } from "../ui/skeleton"

export function TheftMap() {
    const [hotspots, setHotspots] = useState<TheftHotspot[]>([])
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const response = await fetch('/api/hotspots');
            const data = await response.json();
            setHotspots(data);
            setLoading(false);
        }
        fetchData();
    }, []);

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
                    {loading ? (
                       <Skeleton className="w-full h-full" />
                    ) : (
                        <>
                            <Image
                                src="https://placehold.co/800x600/2c3e50/ffffff"
                                alt="Satellite Map of Kigali"
                                layout="fill"
                                objectFit="cover"
                                data-ai-hint="satellite map"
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
                        </>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
