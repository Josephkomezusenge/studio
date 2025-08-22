// src/app/api/hotspots/route.ts
import { NextResponse } from 'next/server';
import { getTheftHotspots } from '@/services/consumer-data';

export async function GET() {
  const hotspots = await getTheftHotspots();
  return NextResponse.json(hotspots);
}
