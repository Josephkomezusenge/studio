// src/app/api/stats/route.ts
import { NextResponse } from 'next/server';
import { getDashboardStats } from '@/services/consumer-data';

export async function GET(request: Request) {
  const stats = await getDashboardStats();
  return NextResponse.json(stats);
}
