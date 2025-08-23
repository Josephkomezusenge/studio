
// src/app/api/consumers/[id]/route.ts
import { NextResponse } from 'next/server';
import { getConsumerById } from '@/services/consumer-data';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const id = params.id;
  const consumer = await getConsumerById(id);

  if (consumer) {
    return NextResponse.json(consumer);
  }
  return new NextResponse('Consumer not found', { status: 404 });
}
