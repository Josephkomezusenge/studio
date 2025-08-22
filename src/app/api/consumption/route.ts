// src/app/api/consumption/route.ts
import { NextResponse } from 'next/server';
import { getMonthlyConsumptionData } from '@/services/consumer-data';

export async function GET() {
  const data = await getMonthlyConsumptionData();
  return NextResponse.json(data);
}
