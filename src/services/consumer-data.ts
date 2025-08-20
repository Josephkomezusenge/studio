'use server';

export interface IncidentResolution {
  details: string;
  photoUrl: string;
}

export interface Incident {
  id: string;
  date: string;
  severity: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Resolved' | `Technician Assigned (${string})` | 'Action Required';
  report: string;
  consumerId: string;
  location: string;
  assignedTechnician?: string;
  resolution?: IncidentResolution;
}

export interface Consumer {
  id: string;
  name: string;
  location: string;
  gpsData: string;
  meterReadings: number[];
  normalConsumptionPattern: number[];
  incidents: Incident[];
  status: 'Active' | 'Inactive' | 'Alert';
}

export interface DashboardStats {
  totalConsumers: { value: number; change: string };
  pendingAlerts: { value: number; change: string };
  energyDistributed: { value: string; change: string };
  potentialRevenueLoss: { value: number; change: string };
}

export interface MonthlyConsumptionData {
    month: string;
    total: number;
    theft: number;
}

export interface TheftHotspot {
    id: number;
    name: string;
    top: string;
    left: string;
}

const consumers: Consumer[] = [
  {
    id: 'CON-001',
    name: 'John Doe',
    location: 'Kacyiru Sector',
    gpsData: '-1.9441, 30.0619',
    meterReadings: [150, 160, 450, 180, 190],
    normalConsumptionPattern: [150, 155, 160, 165, 170],
    status: 'Alert',
    incidents: [
      {
        id: 'CASE-87653',
        consumerId: 'CON-001',
        location: 'Kacyiru Sector',
        date: '2024-07-20',
        severity: 'High',
        status: 'Pending',
        report:
          'Unusually high meter reading of 450kWh detected. Standard deviation analysis suggests potential meter tampering or direct line hooking. Historical data for this consumer shows no similar spikes.',
      },
    ],
  },
  {
    id: 'CON-002',
    name: 'Jane Smith',
    location: 'Kimihurura Sector',
    gpsData: '-1.9564, 30.0887',
    meterReadings: [200, 210, 205, 220, 215],
    normalConsumptionPattern: [200, 205, 210, 215, 220],
    status: 'Active',
    incidents: [
      {
        id: 'CASE-87652',
        consumerId: 'CON-002',
        location: 'Kimihurura Sector',
        date: '2024-07-19',
        severity: 'Medium',
        status: 'In Progress',
        report:
          'Slight but persistent energy consumption reported during a known grid outage. This could indicate an illegal bypass or a secondary power source connected improperly. Dispatch team investigating.',
      },
    ],
  },
  {
    id: 'CON-003',
    name: 'Peter Jones',
    location: 'Gikondo Sector',
    gpsData: '-1.9707, 30.0709',
    meterReadings: [120, 5, 7, 125, 130],
    normalConsumptionPattern: [120, 122, 124, 126, 128],
    status: 'Alert',
    incidents: [
      {
        id: 'CASE-87651',
        consumerId: 'CON-003',
        location: 'Gikondo Sector',
        date: '2024-07-18',
        severity: 'High',
        status: 'Pending',
        report:
          'Meter readings dropped to near-zero for two consecutive days before returning to normal. This pattern is a strong indicator of meter tampering or a temporary bypass. Immediate follow-up required.',
      },
    ],
  },
  {
    id: 'CON-004',
    name: 'Mary Williams',
    location: 'Nyamirambo Sector',
    gpsData: '-1.9772, 30.0457',
    meterReadings: [300, 310, 305, 315, 320],
    normalConsumptionPattern: [300, 305, 310, 315, 320],
    status: 'Active',
    incidents: [
      {
        id: 'CASE-87650',
        consumerId: 'CON-004',
        location: 'Nyamirambo Sector',
        date: '2024-07-17',
        severity: 'Low',
        status: 'Resolved',
        assignedTechnician: 'Mary N.',
        report:
          'A minor discrepancy was noted between the central server data and the meter reading. A remote diagnostic confirmed a communication error which has now been resolved. No evidence of theft.',
        resolution: {
            details: "Performed remote reset of the meter's communication module and verified data synchronization. Consumption levels are now reporting accurately. No signs of physical tampering.",
            photoUrl: "https://placehold.co/600x400.png"
        }
      },
    ],
  },
  {
    id: 'CON-005',
    name: 'David Brown',
    location: 'Remera Sector',
    gpsData: '-1.9589, 30.1044',
    meterReadings: [180, 185, 190, 195, 200],
    normalConsumptionPattern: [180, 185, 190, 195, 200],
    status: 'Active',
    incidents: [
      {
        id: 'CASE-87649',
        consumerId: 'CON-005',
        location: 'Remera Sector',
        date: '2024-07-16',
        severity: 'Medium',
        status: 'In Progress',
        report:
          'Irregular consumption patterns detected at night. While not drastically outside norms, the timing is suspicious and aligns with known local patterns of illegal connections. A field agent is scheduled to visit.',
      },
    ],
  },
];

const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));


export async function getConsumers(): Promise<Consumer[]> {
  await mockDelay(500);
  return Promise.resolve(consumers);
}

export async function getConsumerById(id: string): Promise<Consumer | undefined> {
  await mockDelay(500);
  return Promise.resolve(consumers.find(c => c.id === id));
}

export async function getRecentIncidents(limit = 5): Promise<Incident[]> {
  await mockDelay(800);
  const allIncidents = consumers.flatMap(c => c.incidents);
  allIncidents.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return Promise.resolve(allIncidents.slice(0, limit));
}

export async function getDashboardStats(): Promise<DashboardStats> {
    await mockDelay(700);
    const allIncidents = consumers.flatMap(c => c.incidents);
    const pendingAlerts = allIncidents.filter(i => i.status === 'Pending' || i.status === 'In Progress').length;

    const stats: DashboardStats = {
        totalConsumers: { value: 12345, change: "+5.1% from last month" },
        pendingAlerts: { value: pendingAlerts, change: "2 urgent cases require attention" },
        energyDistributed: { value: "450.8 MWh", change: "+12.2% from last month" },
        potentialRevenueLoss: { value: 5231.89, change: "Based on active theft alerts" },
    };
    return Promise.resolve(stats);
}

export async function getMonthlyConsumptionData(): Promise<MonthlyConsumptionData[]> {
    await mockDelay(1200);
    const data: MonthlyConsumptionData[] = [
      { month: "Jan", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Feb", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Mar", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Apr", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "May", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Jun", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Jul", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Aug", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Sep", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Oct", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Nov", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
      { month: "Dec", total: Math.floor(Math.random() * 2000) + 1000, theft: Math.floor(Math.random() * 500) },
    ];
    return Promise.resolve(data);
}

export async function getTheftHotspots(): Promise<TheftHotspot[]> {
    await mockDelay(400);
    const hotspots: TheftHotspot[] = [
        { id: 1, name: 'Kacyiru Outage', top: '35%', left: '55%' },
        { id: 2, name: 'Gikondo Anomaly', top: '50%', left: '45%' },
        { id: 3, name: 'Remera Power Dip', top: '45%', left: '68%' },
        { id: 4, name: 'Nyamirambo Surge', top: '65%', left: '30%' },
        { id: 5, name: 'Kimihurura Cluster', top: '42%', left: '58%' },
    ];
    return Promise.resolve(hotspots);
}
