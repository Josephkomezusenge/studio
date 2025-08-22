
// src/app/api/analyze-report/route.ts
import { NextResponse } from 'next/server';
import { analyzeTheftReport } from '@/ai/flows/analyze-theft-report';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { report } = body;

    if (!report) {
      return new NextResponse('Missing report field', { status: 400 });
    }

    const analysis = await analyzeTheftReport({ report });
    return NextResponse.json(analysis);
  } catch (error) {
    console.error('AI Analysis API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new NextResponse(JSON.stringify({ message: 'Failed to analyze report', error: errorMessage }), { status: 500 });
  }
}
