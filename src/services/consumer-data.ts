

import { differenceInHours, format, subMonths, isWithinInterval } from 'date-fns';
import { collection, getDocs, doc, updateDoc, deleteDoc, query, where, writeBatch, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { deleteUser } from './user-data';
import { getCostSettings } from './cost-data';

export interface IncidentResolution {
  details: string;
  beforePhotoUrl: string;
  afterPhotoUrl: string;
}

export interface Incident {
  id: string;
  date: string;
  status: 'Pending' | 'In Progress' | 'Resolved' | `Technician Assigned (${string})` | 'Action Required' | 'To be rechecked';
  report: string;
  meterId: string;
  location: string;
  consumerName?: string;
  assignedTechnician?: string;
  assignmentDate?: string;
  resolutionDate?: string;
  resolutionDeadline?: string;
  progressNotes?: string;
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
  balance: number;
  phoneNumber?: string;
  createdAt?: Date;
}

export interface DashboardStats {
  totalConsumers: { value: number; change: string };
  theftAlerts: { value: number; change: string };
  energyDistributed: { value: string; change: string };
  potentialRevenueLoss: { value: number; change: string };
}

export interface MonthlyConsumptionData {
    location: string;
    total: number;
    theft: number;
}

export interface TheftHotspot {
    id: number;
    name:string;
    top: string;
    left: string;
}

export interface TechnicianPerformanceData {
  name: string;
  assigned: number;
  resolved: number;
  avgTime: string;
  overdue: number;
  kpi: number;
}

export interface BillingHistoryItem {
    id: string;
    date: string;
    amount: number;
    units: number;
    status: 'Completed' | 'Failed';
    meterId: string;
}

export type Notification = { 
    id: string; 
    type: 'Low Balance' | 'Theft Alert' | 'Outage' | 'Top-up'; 
    message: string; 
    date: string; 
}

export interface ConsumerDashboardData {
    balance: number;
    avgDailyUsage: number;
    estimatedDaysRemaining: number;
    dailyConsumption: { day: string; usage: number }[];
    notifications: Notification[];
}

let consumers: Consumer[] = [
    {
        id: 'METER-001',
        name: 'John Doe',
        location: 'Kacyiru, Kigali',
        gpsData: '1.9441° S, 30.0619° E',
        meterReadings: [1200, 1250, 1280, 1310, 1345, 1380, 1420],
        normalConsumptionPattern: [50, 40, 30, 35, 35, 40, 45],
        status: 'Active',
        balance: 150.5,
        phoneNumber: '0788000001',
        createdAt: subMonths(new Date(), 1),
        incidents: [
            {
                id: 'CASE-87654',
                date: '2024-07-20',
                status: 'Pending',
                report: 'Unusually low consumption reported, followed by a spike. Suspected meter tampering.',
                meterId: 'METER-001',
                location: 'Kacyiru, Kigali'
            },
            {
                id: 'CASE-87650',
                date: '2024-06-15',
                status: 'Resolved',
                report: 'Consumer reported a meter fault. Investigation found a loose connection.',
                meterId: 'METER-001',
                location: 'Kacyiru, Kigali',
                assignedTechnician: 'Mary N.',
                resolutionDate: '2024-06-16',
                resolution: {
                    details: "Found and tightened a loose connection at the meter base. System is now stable.",
                    beforePhotoUrl: "https://placehold.co/600x400/f87171/ffffff?text=Loose+Wire",
                    afterPhotoUrl: "https://placehold.co/600x400/4ade80/ffffff?text=Connection+Secured"
                }
            }
        ]
    },
    {
        id: 'METER-002',
        name: 'Jane Smith',
        location: 'Gisozi, Kigali',
        gpsData: '1.9360° S, 30.0632° E',
        meterReadings: [2000, 2010, 2020, 2025, 2030, 2035, 2040],
        normalConsumptionPattern: [10, 10, 5, 5, 5, 5, 5],
        status: 'Alert',
        balance: 25.2,
        phoneNumber: '0788000002',
        createdAt: subMonths(new Date(), 3),
        incidents: [
            {
                id: 'CASE-87651',
                date: '2024-07-18',
                status: 'In Progress',
                report: 'Meter bypass detected. Consumption readings are flat despite the property being occupied.',
                meterId: 'METER-002',
                location: 'Gisozi, Kigali',
                assignedTechnician: 'Peter M.',
                assignmentDate: '2024-07-19',
                resolutionDeadline: '2024-07-26',
            }
        ]
    },
    {
        id: 'METER-003',
        name: 'Peter Jones',
        location: 'Kimihurura, Kigali',
        gpsData: '1.9580° S, 30.0865° E',
        meterReadings: [500, 550, 600, 650, 700, 750, 800],
        normalConsumptionPattern: [50, 50, 50, 50, 50, 50, 50],
        status: 'Inactive',
        balance: 0,
        phoneNumber: '0788000003',
        createdAt: subMonths(new Date(), 6),
        incidents: []
    },
     {
        id: 'METER-004',
        name: 'Alice Williams',
        location: 'Kacyiru, Kigali',
        gpsData: '1.9441° S, 30.0619° E',
        meterReadings: [300, 320, 340, 360, 380, 400, 420],
        normalConsumptionPattern: [20, 20, 20, 20, 20, 20, 20],
        status: 'Active',
        balance: 75.0,
        phoneNumber: '0788000004',
        createdAt: subMonths(new Date(), 2),
        incidents: [
             {
                id: 'CASE-87652',
                date: '2024-07-22',
                status: 'To be rechecked',
                report: 'Reported outage, but meter shows power. Technician noted unusual wiring.',
                meterId: 'METER-004',
                location: 'Kacyiru, Kigali',
                assignedTechnician: 'Mary N.',
                assignmentDate: '2024-07-23',
                resolutionDeadline: '2024-07-25',
            }
        ]
    },
    {
        id: 'METER-005',
        name: 'Bob Brown',
        location: 'Gisozi, Kigali',
        gpsData: '1.9360° S, 30.0632° E',
        meterReadings: [1500, 1550, 1600, 1650, 1700, 1750, 1800],
        normalConsumptionPattern: [50, 50, 50, 50, 50, 50, 50],
        status: 'Active',
        balance: 300,
        phoneNumber: '0788000005',
        createdAt: subMonths(new Date(), 12),
        incidents: []
    },
    {
        id: 'METER-006',
        name: 'Charlie Davis',
        location: 'Remera, Kigali',
        gpsData: '1.9630° S, 30.1030° E',
        meterReadings: [800, 820, 830, 835, 840, 845, 850],
        normalConsumptionPattern: [20, 10, 5, 5, 5, 5, 5],
        status: 'Alert',
        balance: 42.8,
        phoneNumber: '0788000006',
        createdAt: subMonths(new Date(), 4),
        incidents: [
            {
                id: 'CASE-90001',
                date: '2024-07-25',
                status: 'Pending',
                report: 'Suspiciously consistent low readings despite being a high-traffic commercial property. Possible meter tampering or bypass.',
                meterId: 'METER-006',
                location: 'Remera, Kigali'
            }
        ]
    },
    {
        id: 'METER-007',
        name: 'Diana Evans',
        location: 'Nyamirambo, Kigali',
        gpsData: '1.9706° S, 30.0500° E',
        meterReadings: [2500, 2550, 2600, 2650, 2700, 2750, 2800],
        normalConsumptionPattern: [50, 50, 50, 50, 50, 50, 50],
        status: 'Active',
        balance: 180.2,
        phoneNumber: '0788000007',
        createdAt: subMonths(new Date(), 8),
        incidents: [
            {
                id: 'CASE-90002',
                date: '2024-07-24',
                status: 'In Progress',
                report: 'Meter connection appears to have been illegally re-routed to bypass the main meter. High energy signature detected off-meter.',
                meterId: 'METER-007',
                location: 'Nyamirambo, Kigali',
                assignedTechnician: 'Peter M.',
                assignmentDate: '2024-07-25',
                resolutionDeadline: '2024-08-01',
            }
        ]
    },
    {
        id: 'METER-008',
        name: 'Frank Green',
        location: 'Kibagabaga, Kigali',
        gpsData: '1.9546° S, 30.1219° E',
        meterReadings: [400, 410, 415, 420, 425, 430, 435],
        normalConsumptionPattern: [10, 5, 5, 5, 5, 5, 5],
        status: 'Active',
        balance: 99.0,
        phoneNumber: '0788000008',
        createdAt: subMonths(new Date(), 5),
        incidents: []
    }
];

let mockBillingHistory: Omit<BillingHistoryItem, 'units'>[] = [
    { id: 'TXN-ABC123', date: '2024-07-20T10:00:00Z', amount: 5000, status: 'Completed', meterId: 'METER-001' },
    { id: 'TXN-DEF456', date: '2024-07-15T14:30:00Z', amount: 10000, status: 'Completed', meterId: 'METER-002' },
    { id: 'TXN-GHI789', date: '2024-07-22T09:00:00Z', amount: 2000, status: 'Failed', meterId: 'METER-003' },
];

let mockNotifications: Notification[] = [
    { id: 'notif-2', type: 'Theft Alert', message: 'Unusual activity detected on your meter. An investigation is underway.', date: '2024-07-20T00:00:00Z' },
    { id: 'notif-3', type: 'Outage', message: 'A planned outage is scheduled for your area tomorrow from 9 AM to 1 PM.', date: '2024-07-18T00:00:00Z' },
];

let currentBalance = 12.5;

const LOW_BALANCE_THRESHOLD = 10;

export async function getConsumerDashboardData(): Promise<ConsumerDashboardData> {
    const dailyConsumption = [
        { day: "Mon", usage: parseFloat((Math.random() * (7 - 2) + 2).toFixed(2)) },
        { day: "Tue", usage: parseFloat((Math.random() * (7 - 2) + 2).toFixed(2)) },
        { day: "Wed", usage: parseFloat((Math.random() * (7 - 2) + 2).toFixed(2)) },
        { day: "Thu", usage: parseFloat((Math.random() * (7 - 2) + 2).toFixed(2)) },
        { day: "Fri", usage: parseFloat((Math.random() * (7 - 2) + 2).toFixed(2)) },
        { day: "Sat", usage: parseFloat((Math.random() * (7 - 2) + 2).toFixed(2)) },
        { day: "Sun", usage: parseFloat((Math.random() * (7 - 2) + 2).toFixed(2)) },
    ];
    
    const totalUsage = dailyConsumption.reduce((sum, day) => sum + day.usage, 0);
    const avgDailyUsage = totalUsage / dailyConsumption.length;
    const estimatedDaysRemaining = avgDailyUsage > 0 ? currentBalance / avgDailyUsage : Infinity;

    // Check for low balance and add a notification if needed
    await updateConsumerNotifications();

    const data: ConsumerDashboardData = {
        balance: currentBalance,
        avgDailyUsage: avgDailyUsage,
        estimatedDaysRemaining: estimatedDaysRemaining,
        dailyConsumption: dailyConsumption,
        notifications: mockNotifications.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    };
    return data;
}


export async function getConsumers(): Promise<Consumer[]> {
    try {
        const firestoreConsumersSnapshot = await getDocs(collection(db, "consumers"));
        const firestoreConsumers: Consumer[] = firestoreConsumersSnapshot.docs.map(doc => {
            const data = doc.data();
            const createdAt = data.createdAt ? data.createdAt.toDate() : new Date();
            return {
                id: data.meterId || doc.id,
                name: data.username || 'N/A',
                location: data.location || 'N/A',
                phoneNumber: data.phoneNumber || 'N/A',
                createdAt: createdAt,
                gpsData: 'N/A', // Placeholder
                meterReadings: [], // Placeholder
                normalConsumptionPattern: [], // Placeholder
                incidents: [], // Placeholder
                status: 'Active',
                balance: Math.floor(Math.random() * 200), // Random balance
            };
        });
        
        // Combine and remove duplicates, giving preference to Firestore data
        const combined = [...firestoreConsumers, ...consumers];
        const uniqueConsumers = Array.from(new Map(combined.map(item => [item.id, item])).values());
        
        return uniqueConsumers;

    } catch (error) {
        console.error("Error fetching consumers from Firestore:", error);
        return consumers; // Fallback to mock data on error
    }
}

export async function getConsumerById(id: string): Promise<Consumer | null> {
    // First, check mock data
    const mockConsumer = consumers.find(c => c.id === id);
    if (mockConsumer) {
        const hasUnresolvedIncident = mockConsumer.incidents.some(incident => incident.status !== 'Resolved');
        return {
            ...mockConsumer,
            status: hasUnresolvedIncident ? 'Alert' : 'Active',
        };
    }

    // If not in mock, check Firestore
    try {
        let docRef = doc(db, "consumers", id);
        let docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
             const q = query(collection(db, "consumers"), where("meterId", "==", id));
             const querySnapshot = await getDocs(q);
             if(!querySnapshot.empty) {
                docSnap = querySnapshot.docs[0];
             } else {
                return null;
             }
        }
       
        const data = docSnap.data();
        return {
            id: docSnap.id,
            name: data.username,
            location: data.location,
            phoneNumber: data.phoneNumber,
            createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
            balance: Math.floor(Math.random() * 200),
            status: 'Active',
            gpsData: 'N/A',
            meterReadings: [],
            normalConsumptionPattern: [],
            incidents: [],
        };
        
    } catch (error) {
        console.error("Error fetching consumer from Firestore:", error);
        return null;
    }
}


export async function getConsumerByName(name: string): Promise<Consumer | undefined> {
  const allConsumers = await getConsumers();
  const consumer = allConsumers.find(c => c.name === name);
  if (!consumer) return undefined;
  const hasUnresolvedIncident = consumer.incidents.some(incident => incident.status !== 'Resolved');
  return {
    ...consumer,
    status: hasUnresolvedIncident ? 'Alert' : 'Active',
  };
}

export async function getRecentIncidents(limit = 100): Promise<Incident[]> {
  const allConsumers = await getConsumers();
  const allIncidents = allConsumers.flatMap(c => 
    c.incidents.map(incident => ({
        ...incident,
        consumerName: c.name,
    }))
  );
  allIncidents.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return allIncidents.slice(0, limit);
}

export async function getIncidentsByTechnician(technicianName: string): Promise<Incident[]> {
    const allIncidents = await getRecentIncidents();
    const openTickets = allIncidents.filter(incident => incident.assignedTechnician === technicianName && incident.status !== 'Resolved');
    const inProgressTickets = allIncidents.filter(incident => incident.assignedTechnician === technicianName && incident.status === 'In Progress');
    
    // Combine and remove duplicates, ensuring 'In Progress' are included with other open tickets.
    const combined = [...openTickets, ...inProgressTickets];
    const uniqueIncidents = Array.from(new Set(combined.map(a => a.id)))
        .map(id => {
            return combined.find(a => a.id === id)!
        });
        
    return uniqueIncidents;
}

export async function updateIncident(incidentId: string, updates: Partial<Incident>): Promise<Incident> {
    let updatedIncident: Incident | undefined;

    consumers = consumers.map(consumer => {
        const incidentIndex = consumer.incidents.findIndex(inc => inc.id === incidentId);
        if (incidentIndex !== -1) {
            const originalIncident = consumer.incidents[incidentIndex];
            const newIncidentData = { ...originalIncident, ...updates };
            consumer.incidents[incidentIndex] = newIncidentData;
            updatedIncident = newIncidentData;
        }
        return consumer;
    });

    if (updatedIncident) {
        return updatedIncident;
    }
    
    throw new Error("Incident not found");
}


export async function getDashboardStats(): Promise<DashboardStats> {
    const allIncidents = await getRecentIncidents();
    const unresolvedIncidents = allIncidents.filter(i => i.status !== 'Resolved');
    const theftAlerts = unresolvedIncidents.length;
    const recheckedCount = allIncidents.filter(i => i.status === 'To be rechecked').length;
    const allConsumers = await getConsumers();
    
    const totalKwh = allConsumers.reduce((acc, consumer) => {
        const lastReading = consumer.meterReadings[consumer.meterReadings.length - 1] || 0;
        return acc + lastReading;
    }, 0);
    const totalMwh = (totalKwh / 1000).toFixed(1);

    // Assuming an average loss of 15,000 RWF per unresolved incident
    const averageLossPerIncident = 15000;
    const potentialRevenueLoss = theftAlerts * averageLossPerIncident;

    const stats: DashboardStats = {
        totalConsumers: { value: allConsumers.length, change: "+5.1% from last month" },
        theftAlerts: { value: theftAlerts, change: `${recheckedCount} cases require re-checking` },
        energyDistributed: { value: `${totalMwh} MWh`, change: "+12.2% from last month" },
        potentialRevenueLoss: { value: potentialRevenueLoss, change: "Based on active theft alerts" },
    };
    return stats;
}

export async function getMonthlyConsumptionData(): Promise<MonthlyConsumptionData[]> {
    const allConsumers = await getConsumers();

    const consumptionByLocation: Record<string, { total: number; theft: number }> = {};

    allConsumers.forEach(consumer => {
        const location = consumer.location.split(',')[0].trim(); // Use a simpler location name (e.g., "Kacyiru")
        if (!consumptionByLocation[location]) {
            consumptionByLocation[location] = { total: 0, theft: 0 };
        }

        // Simulate monthly consumption for each consumer
        const baseConsumption = Math.random() * (150 - 50) + 50; // Each consumer uses 50-150 kWh/month
        const theft = baseConsumption * (Math.random() * 0.15); // Theft is 0-15% of consumption
        const total = baseConsumption + theft;
        
        consumptionByLocation[location].total += total;
        consumptionByLocation[location].theft += theft;
    });

    const data: MonthlyConsumptionData[] = Object.entries(consumptionByLocation).map(([location, values]) => ({
        location,
        total: Math.floor(values.total),
        theft: Math.floor(values.theft),
    }));

    return data;
}

export async function getTheftHotspots(): Promise<TheftHotspot[]> {
    const allIncidents = await getRecentIncidents();
    const unresolvedIncidents = allIncidents.filter(incident => incident.status !== 'Resolved');

    // Group incidents by location
    const locations: Record<string, number> = {};
    unresolvedIncidents.forEach(incident => {
        if(locations[incident.location]) {
            locations[incident.location]++;
        } else {
            locations[incident.location] = 1;
        }
    });
    
    // Create hotspots from locations with unresolved incidents
    const hotspots: TheftHotspot[] = Object.keys(locations).map((location, index) => ({
        id: index + 1,
        name: `${location} (${locations[location]} active alert${locations[location] > 1 ? 's' : ''})`,
        // Assign random positions for visualization purposes
        top: `${Math.random() * (80 - 20) + 20}%`,
        left: `${Math.random() * (80 - 20) + 20}%`,
    }));
    
    return hotspots;
}

export async function getTechnicianPerformance(): Promise<TechnicianPerformanceData[]> {
    const allIncidents = await getRecentIncidents();
    
    const technicianMap: Record<string, { assigned: number; resolved: number; totalResolutionHours: number; overdue: number; resolvedCount: number; }> = {};

    allIncidents.forEach(incident => {
        if (incident.assignedTechnician) {
            const techName = incident.assignedTechnician;
            if (!technicianMap[techName]) {
                technicianMap[techName] = { assigned: 0, resolved: 0, totalResolutionHours: 0, overdue: 0, resolvedCount: 0 };
            }
            
            technicianMap[techName].assigned++;

            if (incident.status === 'Resolved') {
                technicianMap[techName].resolved++;
                if (incident.assignmentDate && incident.resolutionDate) {
                    const resolutionHours = differenceInHours(new Date(incident.resolutionDate), new Date(new Date(incident.assignmentDate)));
                    technicianMap[techName].totalResolutionHours += resolutionHours;
                    technicianMap[techName].resolvedCount++;
                }
            }

            if (incident.resolutionDeadline && new Date() > new Date(incident.resolutionDeadline) && incident.status !== 'Resolved') {
                technicianMap[techName].overdue++;
            }
        }
    });

    const performanceData: TechnicianPerformanceData[] = Object.entries(technicianMap).map(([name, data]) => {
        const avgHours = data.resolvedCount > 0 ? (data.totalResolutionHours / data.resolvedCount) : 0;
        const avgDays = (avgHours / 24).toFixed(1);
        const effectiveResolved = data.resolved - data.overdue;
        const kpi = data.assigned > 0 ? (Math.max(0, effectiveResolved) / data.assigned) * 100 : 0;

        return {
            name,
            assigned: data.assigned,
            resolved: data.resolved,
            avgTime: `${avgDays} days`,
            overdue: data.overdue,
            kpi,
        };
    });

    return performanceData.sort((a,b) => b.kpi - a.kpi);
}

async function updateConsumerNotifications() {
    // Remove existing low balance notifications to avoid duplicates
    mockNotifications = mockNotifications.filter(n => n.type !== 'Low Balance');
    
    // Add a new low balance notification if needed
    if (currentBalance < LOW_BALANCE_THRESHOLD) {
        mockNotifications.unshift({
            id: `notif-low-balance-${Date.now()}`,
            type: 'Low Balance',
            message: `Your electricity balance is low (${currentBalance.toFixed(2)} kWh). Please top up soon.`,
            date: new Date().toISOString(),
        });
    }
}


async function addTopUpNotification(bill: BillingHistoryItem) {
    const newNotification: Notification = {
        id: `notif-topup-${bill.id}`,
        type: 'Top-up',
        message: `Successfully purchased ${bill.units.toFixed(2)} kWh for RWF ${bill.amount.toLocaleString()}.`,
        date: new Date().toISOString(),
    };
    mockNotifications.unshift(newNotification);
    await updateConsumerNotifications(); // Check for low balance after top-up
}


export async function addBillingHistoryItem(item: { amount: number; status: 'Completed' | 'Failed', meterId: string; }): Promise<BillingHistoryItem> {
    const newItem = {
        ...item,
        id: `TXN-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
        date: new Date().toISOString(),
        units: 0 // Will be calculated below
    };

    const costSettings = await getCostSettings();
    const now = new Date();
    let pricePerKwh = costSettings.basePrice;

    if (costSettings.promo.startDate && costSettings.promo.endDate) {
         if (isWithinInterval(now, { start: new Date(costSettings.promo.startDate), end: new Date(costSettings.promo.endDate) })) {
            pricePerKwh = costSettings.promo.price;
        }
    }
    
    newItem.units = newItem.amount / pricePerKwh;
    
    if(newItem.status === 'Completed'){
        currentBalance += newItem.units;
        await addTopUpNotification(newItem);
    }
    
    mockBillingHistory.unshift(newItem);

    return newItem;
}

export async function getBillingHistory(): Promise<BillingHistoryItem[]> {
    const costSettings = await getCostSettings();

    const historyWithUnits = mockBillingHistory.map(item => {
        if (item.status === 'Failed') {
            return { ...item, units: 0 };
        }

        const transactionDate = new Date(item.date);
        let pricePerKwh = costSettings.basePrice;

        if (costSettings.promo.startDate && costSettings.promo.endDate) {
            if (isWithinInterval(transactionDate, { start: new Date(costSettings.promo.startDate), end: new Date(costSettings.promo.endDate) })) {
                pricePerKwh = costSettings.promo.price;
            }
        }
        
        const units = item.amount / pricePerKwh;
        return { ...item, units };
    });

    return historyWithUnits.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getBillingHistoryForConsumer(consumerId: string): Promise<BillingHistoryItem[]> {
    const allHistory = await getBillingHistory();
    // In a real app, you would filter by consumerId. Here we simulate it.
    // For seeded data, we match by meterId. For new users, it would be a proper user ID.
    return allHistory.filter(item => item.meterId === consumerId || item.meterId === `METER-00${parseInt(consumerId.slice(-1)) + 1}`);
}


export async function deleteBillingHistoryItem(itemId: string): Promise<{ success: boolean }> {
    const initialLength = mockBillingHistory.length;
    mockBillingHistory = mockBillingHistory.filter(item => item.id !== itemId);
    if (mockBillingHistory.length < initialLength) {
        return { success: true };
    }
    return { success: false };
}

export async function markNotificationAsRead(notificationId: string): Promise<{ success: boolean }> {
    const initialLength = mockNotifications.length;
    mockNotifications = mockNotifications.filter(n => n.id !== notificationId);
    if (mockNotifications.length < initialLength) {
        return { success: true };
    }
    return { success: false };
}

export async function getConsumersByLocation(location: string): Promise<Consumer[]> {
    const allConsumers = await getConsumers();
    return allConsumers.filter(c => c.location.startsWith(location));
}

export async function updateConsumer(
    consumerId: string, 
    originalUsername: string,
    updates: { username: string; location: string; phoneNumber: string; password?: string }
): Promise<void> {
    const consumerInMock = consumers.find(c => c.id === consumerId);

    if (consumerInMock) {
        // This is a seeded consumer, update the mock array
        consumers = consumers.map(c => c.id === consumerId ? { ...c, name: updates.username, location: updates.location, phoneNumber: updates.phoneNumber } : c);
    } else {
        // This is a Firestore consumer, update the database
        const consumerRef = doc(db, "consumers", consumerId);
        await updateDoc(consumerRef, { username: updates.username, location: updates.location, phoneNumber: updates.phoneNumber });
    }
    
    // Also update the associated login from localStorage simulation
    if (typeof window !== 'undefined' && window.localStorage) {
        const signedUpUsers = JSON.parse(localStorage.getItem('signed_up_users') || '[]');
        const userIndex = signedUpUsers.findIndex((u: any) => u.username === originalUsername);

        if (userIndex !== -1) {
            signedUpUsers[userIndex].username = updates.username;
            signedUpUsers[userIndex].location = updates.location;
            signedUpUsers[userIndex].phoneNumber = updates.phoneNumber;
            if (updates.password) {
                 signedUpUsers[userIndex].password = updates.password;
            }
        }
        localStorage.setItem('signed_up_users', JSON.stringify(signedUpUsers));
    }
}

export async function deleteConsumer(consumerId: string, username: string): Promise<void> {
    // Delete from mock data if exists
    const initialMockLength = consumers.length;
    consumers = consumers.filter(c => c.id !== consumerId);
    
    // If it wasn't in mock data, or to be safe, try deleting from Firestore
    if(initialMockLength === consumers.length) {
        try {
            const consumerRef = doc(db, "consumers", consumerId);
            await deleteDoc(consumerRef);
        } catch (error) {
            // It might not exist in firestore if it was a seeded user.
            // Check if there's any user with that meterId to be sure.
            const q = query(collection(db, "consumers"), where("username", "==", username));
            const querySnapshot = await getDocs(q);
            const batch = writeBatch(db);
            querySnapshot.forEach((doc) => {
                batch.delete(doc.ref);
            });
            await batch.commit();
        }
    }

    // Also delete the associated login from localStorage simulation
    deleteUser(consumerId, username);
}

    
