
// src/app/api/support/route.ts
import { NextResponse } from 'next/server';
import { supportAssistant } from '@/ai/flows/support-assistant';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { query } = body;

    if (!query) {
      return new NextResponse('Missing query field', { status: 400 });
    }

    const assistantResponse = await supportAssistant({ query });
    return NextResponse.json(assistantResponse);
  } catch (error) {
    console.error('AI Support API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new NextResponse(JSON.stringify({ message: 'Failed to get support response', error: errorMessage }), { status: 500 });
  }
}
