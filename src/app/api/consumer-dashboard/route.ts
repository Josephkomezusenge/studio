
// src/app/api/consumer-dashboard/route.ts
import { NextResponse } from 'next/server';
import { getConsumerDashboardData } from '@/services/consumer-data';

export async function GET() {
  const data = await getConsumerDashboardData();
  return NextResponse.json(data);
}
