
// src/app/api/billing/route.ts
import { NextResponse } from 'next/server';
import { getBillingHistory, addBillingHistoryItem } from '@/services/consumer-data';

export async function GET() {
  const history = await getBillingHistory();
  return NextResponse.json(history);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { amount, status, meterId } = body;

  if (!amount || !status || !meterId) {
    return new NextResponse('Missing required fields', { status: 400 });
  }

  const newItem = await addBillingHistoryItem({ amount, status, meterId });
  return NextResponse.json(newItem, { status: 201 });
}
