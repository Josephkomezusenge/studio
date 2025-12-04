
// src/app/api/incidents/route.ts
import { NextResponse } from 'next/server';
import { getRecentIncidents, getIncidentsByTechnician, updateIncident } from '@/services/consumer-data';

export const revalidate = 0;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = searchParams.get('limit');
  const technicianName = searchParams.get('technicianName');

  if (technicianName) {
      const incidents = await getIncidentsByTechnician(technicianName);
      return NextResponse.json(incidents);
  }

  const incidents = await getRecentIncidents(limit ? parseInt(limit) : 100);
  return NextResponse.json(incidents);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { incidentId, updates } = body;

        if (!incidentId || !updates) {
            return new NextResponse('Missing incidentId or updates field', { status: 400 });
        }

        const updatedIncident = await updateIncident(incidentId, updates);
        return NextResponse.json(updatedIncident);
    } catch (error) {
        console.error('API Update Incident Error:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return new NextResponse(JSON.stringify({ message: 'Failed to update incident', error: errorMessage }), { status: 500 });
    }
}
