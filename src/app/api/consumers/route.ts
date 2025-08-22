// src/app/api/consumers/route.ts
import { NextResponse } from 'next/server';
import { getConsumers, getConsumerByName, getConsumersByLocation } from '@/services/consumer-data';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get('name');
  const location = searchParams.get('location');

  if (name) {
    const consumer = await getConsumerByName(name);
    if (consumer) {
      return NextResponse.json(consumer);
    }
    return new NextResponse('Consumer not found', { status: 404 });
  }

  if (location) {
    const consumers = await getConsumersByLocation(location);
    return NextResponse.json(consumers);
  }

  const consumers = await getConsumers();
  return NextResponse.json(consumers);
}
