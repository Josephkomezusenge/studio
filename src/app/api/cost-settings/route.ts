
import { NextResponse } from 'next/server';
import { getCostSettings, updateCostSettings } from '@/services/cost-data';

export async function GET(request: Request) {
  try {
    const settings = await getCostSettings();
    return NextResponse.json(settings);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new NextResponse(JSON.stringify({ message: 'Failed to fetch cost settings', error: errorMessage }), { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const updatedSettings = await updateCostSettings(body);
    return NextResponse.json(updatedSettings);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new NextResponse(JSON.stringify({ message: 'Failed to update cost settings', error: errorMessage }), { status: 500 });
  }
}
