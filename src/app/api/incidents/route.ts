// src/app/api/incidents/route.ts
import { NextResponse } from 'next/server';
import { getRecentIncidents } from '@/services/consumer-data';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = searchParams.get('limit');
  const incidents = await getRecentIncidents(limit ? parseInt(limit) : 100);
  return NextResponse.json(incidents);
}
