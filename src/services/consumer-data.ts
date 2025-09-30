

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
        id: "METER-001",
        name: "Alice U.",
        location: "Kacyiru, Kigali",
        gpsData: "1.9441° S, 30.0619° E",
        meterReadings: [120, 125, 130, 132, 138, 145, 150],
        normalConsumptionPattern: [5, 5, 2, 6, 7, 5, 5],
        status: "Active",
        balance: 45.7,
        phoneNumber: "0788111222",
        createdAt: subMonths(new Date(), 2),
        incidents: [
            {
                id: "CASE-87654",
                date: "2024-07-25T10:00:00Z",
                status: "In Progress",
                report: "Meter appears to have been tampered with. The seal is broken and there are visible scratches on the casing. Consumption has dropped by 50% in the last week, which is highly suspicious.",
                meterId: "METER-001",
                location: "Kacyiru, Kigali",
            },
        ],
    },
    {
        id: "METER-002",
        name: "Bob K.",
        location: "Kimihurura, Kigali",
        gpsData: "1.9564° S, 30.0821° E",
        meterReadings: [200, 210, 220, 235, 250, 260, 275],
        normalConsumptionPattern: [10, 10, 15, 15, 10, 15, 15],
        status: "Active",
        balance: 120.1,
        phoneNumber: "0788222333",
        createdAt: subMonths(new Date(), 3),
        incidents: [
            {
                id: "CASE-87653",
                date: "2024-07-24T14:30:00Z",
                status: "Resolved",
                report: "A bypass connection was found, illegally diverting power to a neighboring unauthorized structure. The illegal connection has been removed and the meter recalibrated.",
                meterId: "METER-002",
                location: "Kimihurura, Kigali",
                assignedTechnician: "John K.",
                assignmentDate: "2024-07-24T15:00:00Z",
                resolutionDate: "2024-07-25T11:00:00Z",
                resolutionDeadline: "2024-07-25T17:00:00Z",
                resolution: {
                    details: "Technician identified and removed an illegal bypass. Meter functionality has been restored to normal.",
                    beforePhotoUrl: "https://placehold.co/600x400.png",
                    afterPhotoUrl: "https://placehold.co/600x400.png"
                }
            },
        ],
    },
     {
        id: "METER-003",
        name: "Charlie M.",
        location: "Gisozi, Kigali",
        gpsData: "1.9217° S, 30.0631° E",
        meterReadings: [50, 55, 58, 60, 62, 65, 70],
        normalConsumptionPattern: [5, 3, 2, 2, 3, 5, 5],
        status: "Active",
        balance: 8.2,
        phoneNumber: "0788333444",
        createdAt: subMonths(new Date(), 1),
        incidents: [
             {
                id: "CASE-87652",
                date: "2024-07-23T09:00:00Z",
                status: "In Progress",
                report: "Sudden and unexplained drop in consumption. No visual signs of tampering, but the meter readings are inconsistent with historical data for this user. Possible internal fault or sophisticated tampering.",
                meterId: "METER-003",
                location: "Gisozi, Kigali",
                assignedTechnician: "Mary N.",
                assignmentDate: "2024-07-23T10:00:00Z",
                resolutionDeadline: "2024-07-26T17:00:00Z",
                progressNotes: "Technician is on site and has begun diagnostics. Preliminary findings suggest a potential software issue with the meter's reporting."
            },
        ],
    },
    {
        id: "METER-004",
        name: "David T.",
        location: "Remera, Kigali",
        gpsData: "1.9634° S, 30.1065° E",
        meterReadings: [300, 310, 320, 325, 330, 340, 350],
        normalConsumptionPattern: [10, 10, 5, 5, 10, 10, 10],
        status: "Active",
        balance: 75.0,
        phoneNumber: "0788444555",
        createdAt: subMonths(new Date(), 4),
        incidents: [
            {
                id: "CASE-87651",
                date: "2024-07-22T11:00:00Z",
                status: 'To be rechecked',
                report: "The user reported a complete power outage. A technician was dispatched and resolved the issue by replacing a faulty circuit breaker. However, the user is now reporting abnormally high readings.",
                meterId: "METER-004",
                location: "Remera, Kigali",
                assignedTechnician: "Peter M.",
                assignmentDate: "2024-07-22T12:00:00Z",
                resolutionDate: "2024-07-22T16:00:00Z",
                resolutionDeadline: "2024-07-24T17:00:00Z",
                 resolution: {
                    details: "Replaced main breaker. Power restored.",
                    beforePhotoUrl: "https://placehold.co/600x400.png",
                    afterPhotoUrl: "https://placehold.co/600x400.png"
                }
            },
        ],
    },
     {
        id: "METER-005",
        name: "Eva G.",
        location: "Nyamirambo, Kigali",
        gpsData: "1.9772° S, 30.0409° E",
        meterReadings: [150, 155, 160, 162, 165, 170, 175],
        normalConsumptionPattern: [5, 5, 2, 3, 5, 5, 5],
        status: "Active",
        balance: 15.5,
        phoneNumber: "0788555666",
        createdAt: subMonths(new Date(), 1),
        incidents: [
             {
                id: "CASE-87650",
                date: "2024-07-21T08:00:00Z",
                status: 'In Progress',
                report: "Anonymous tip-off about an illegal connection at this location. No significant data anomaly detected, but a physical inspection is required to verify the claim.",
                meterId: "METER-005",
                 assignedTechnician: "technician@1234",
                assignmentDate: "2024-07-25T16:00:00Z",
                resolutionDeadline: "2024-07-28T17:00:00Z",
            },
        ],
    },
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

const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));


export async function getConsumerDashboardData(): Promise<ConsumerDashboardData> {
    await mockDelay(500);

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
    return Promise.resolve(data);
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

        // Combine seeded data with Firestore data, avoiding duplicates
        const combinedConsumers = [...consumers];
        firestoreConsumers.forEach(newConsumer => {
            if (!combinedConsumers.some(c => c.id === newConsumer.id || c.name === newConsumer.name)) {
                combinedConsumers.push(newConsumer);
            }
        });

        return combinedConsumers;
    } catch (error) {
        console.error("Error fetching consumers from Firestore:", error);
        // Fallback to only seeded data in case of an error
        return consumers;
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
  return Promise.resolve({
    ...consumer,
    status: hasUnresolvedIncident ? 'Alert' : 'Active',
  });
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
  return Promise.resolve(allIncidents.slice(0, limit));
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
        return Promise.resolve(updatedIncident);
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
    return Promise.resolve(stats);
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

    return Promise.resolve(data);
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
    
    return Promise.resolve(hotspots);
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

    return Promise.resolve(performanceData.sort((a,b) => b.kpi - a.kpi));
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

    return Promise.resolve(newItem);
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

    return Promise.resolve(historyWithUnits.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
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
        return Promise.resolve({ success: true });
    }
    return Promise.resolve({ success: false });
}

export async function markNotificationAsRead(notificationId: string): Promise<{ success: boolean }> {
    const initialLength = mockNotifications.length;
    mockNotifications = mockNotifications.filter(n => n.id !== notificationId);
    if (mockNotifications.length < initialLength) {
        return Promise.resolve({ success: true });
    }
    return Promise.resolve({ success: false });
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
