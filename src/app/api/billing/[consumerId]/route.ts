
// src/app/api/billing/[consumerId]/route.ts
import { NextResponse } from 'next/server';
import { getBillingHistoryForConsumer } from '@/services/consumer-data';

export async function GET(
  request: Request,
  { params }: { params: { consumerId: string } }
) {
  const consumerId = params.consumerId;
  if (!consumerId) {
    return new NextResponse('Missing consumer ID', { status: 400 });
  }
  
  const history = await getBillingHistoryForConsumer(consumerId);
  return NextResponse.json(history);
}
