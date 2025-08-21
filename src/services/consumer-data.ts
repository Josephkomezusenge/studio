

'use server';

import { differenceInHours, format } from 'date-fns';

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
}

export interface DashboardStats {
  totalConsumers: { value: number; change: string };
  theftAlerts: { value: number; change: string };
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

let consumers: Consumer[] = [];

let mockBillingHistory: Omit<BillingHistoryItem, 'units'>[] = [];

let mockNotifications: Notification[] = [
    { id: 'notif-2', type: 'Theft Alert', message: 'Unusual activity detected on your meter. An investigation is underway.', date: '2024-07-20T00:00:00Z' },
    { id: 'notif-3', type: 'Outage', message: 'A planned outage is scheduled for your area tomorrow from 9 AM to 1 PM.', date: '2024-07-18T00:00:00Z' },
];

let currentBalance = 12.5;

const LOW_BALANCE_THRESHOLD = 10;

const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));


export async function getConsumers(): Promise<Consumer[]> {
  await mockDelay(500);

  // In a real app this would come from a database.
  // We check localStorage for signed up users.
  if (typeof localStorage !== 'undefined') {
    const signedUpUsers = JSON.parse(localStorage.getItem('signed_up_users') || '[]');
    
    const allConsumers = signedUpUsers.map((user: any) => ({
        id: user.meterId,
        name: user.username,
        location: user.location,
        gpsData: 'N/A',
        meterReadings: [],
        normalConsumptionPattern: [],
        incidents: [],
        status: 'Active',
    }));
    
    return Promise.resolve(allConsumers);
  }
  
  return Promise.resolve([]);
}

export async function getConsumerById(id: string): Promise<Consumer | undefined> {
  await mockDelay(500);
  const consumer = consumers.find(c => c.id === id);
  if (!consumer) return undefined;

  const hasUnresolvedIncident = consumer.incidents.some(incident => incident.status !== 'Resolved');
  return Promise.resolve({
    ...consumer,
    status: hasUnresolvedIncident ? 'Alert' : 'Active',
  });
}

export async function getConsumerByName(name: string): Promise<Consumer | undefined> {
  await mockDelay(100);
  const consumer = consumers.find(c => c.name === name);
  if (!consumer) return undefined;
  const hasUnresolvedIncident = consumer.incidents.some(incident => incident.status !== 'Resolved');
  return Promise.resolve({
    ...consumer,
    status: hasUnresolvedIncident ? 'Alert' : 'Active',
  });
}

export async function getRecentIncidents(limit = 100): Promise<Incident[]> {
  await mockDelay(800);
  const allIncidents = consumers.flatMap(c => 
    c.incidents.map(incident => ({
        ...incident,
        consumerName: c.name,
    }))
  );
  allIncidents.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return Promise.resolve(allIncidents.slice(0, limit));
}

export async function getDashboardStats(): Promise<DashboardStats> {
    await mockDelay(700);
    const allIncidents = consumers.flatMap(c => c.incidents);
    const unresolvedIncidents = allIncidents.filter(i => i.status !== 'Resolved');
    const theftAlerts = unresolvedIncidents.length;
    const recheckedCount = allIncidents.filter(i => i.status === 'To be rechecked').length;
    const allConsumers = await getConsumers();
    
    const totalKwh = consumers.reduce((acc, consumer) => {
        const lastReading = consumer.meterReadings[consumer.meterReadings.length - 1] || 0;
        return acc + lastReading;
    }, 0)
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
    await mockDelay(1000);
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
                    const resolutionHours = differenceInHours(new Date(incident.resolutionDate), new Date(incident.assignmentDate));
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
    await mockDelay(100);
    const newNotification: Notification = {
        id: `notif-topup-${bill.id}`,
        type: 'Top-up',
        message: `Successfully purchased ${bill.units.toFixed(2)} kWh for RWF ${bill.amount.toLocaleString()}.`,
        date: new Date().toISOString(),
    };
    mockNotifications.unshift(newNotification);
    await updateConsumerNotifications(); // Check for low balance after top-up
}


export async function getConsumerDashboardData(): Promise<ConsumerDashboardData> {
    await mockDelay(1000);
    await updateConsumerNotifications(); // Always check balance on data fetch

    const dailyConsumption = [
        { day: 'Mon', usage: 5.2 },
        { day: 'Tue', usage: 4.8 },
        { day: 'Wed', usage: 6.1 },
        { day: 'Thu', usage: 5.5 },
        { day: 'Fri', usage: 7.3 },
        { day: 'Sat', usage: 8.9 },
        { day: 'Sun', usage: 8.1 },
    ];
    
    const avgDailyUsage = dailyConsumption.reduce((acc, day) => acc + day.usage, 0) / dailyConsumption.length;
    const estimatedDaysRemaining = currentBalance / avgDailyUsage;

    const data: ConsumerDashboardData = {
        balance: currentBalance,
        avgDailyUsage,
        estimatedDaysRemaining,
        dailyConsumption,
        notifications: mockNotifications.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    };
    return Promise.resolve(data);
}

export async function addBillingHistoryItem(item: { amount: number; status: 'Completed' | 'Failed', meterId: string; }): Promise<BillingHistoryItem> {
    await mockDelay(100);
    const newItem = {
        ...item,
        id: `TXN-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
        date: new Date().toISOString(),
        units: 0 // Will be calculated below
    };

    const transactionDate = new Date(newItem.date);
    const dayOfMonth = transactionDate.getDate();

    let pricePerKwh = 0;
    if (dayOfMonth >= 1 && dayOfMonth <= 14) {
        pricePerKwh = 204.0816326531 / 2;
    } else {
        pricePerKwh = 204.0816326531;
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
    await mockDelay(600);
    const historyWithUnits = mockBillingHistory.map(item => {
        if (item.status === 'Failed') {
            return { ...item, units: 0 };
        }

        const transactionDate = new Date(item.date);
        const dayOfMonth = transactionDate.getDate();

        let pricePerKwh = 0;
        if (dayOfMonth >= 1 && dayOfMonth <= 14) {
            pricePerKwh = 204.0816326531 / 2; // ~102.04 RWF/kWh
        } else {
            pricePerKwh = 204.0816326531; // ~204.08 RWF/kWh
        }

        const units = item.amount / pricePerKwh;
        return { ...item, units };
    });

    return Promise.resolve(historyWithUnits.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
}

export async function deleteBillingHistoryItem(itemId: string): Promise<{ success: boolean }> {
    await mockDelay(300);
    const initialLength = mockBillingHistory.length;
    mockBillingHistory = mockBillingHistory.filter(item => item.id !== itemId);
    if (mockBillingHistory.length < initialLength) {
        return Promise.resolve({ success: true });
    }
    return Promise.resolve({ success: false });
}

export async function markNotificationAsRead(notificationId: string): Promise<{ success: boolean }> {
    await mockDelay(100);
    const initialLength = mockNotifications.length;
    mockNotifications = mockNotifications.filter(n => n.id !== notificationId);
    if (mockNotifications.length < initialLength) {
        return Promise.resolve({ success: true });
    }
    return Promise.resolve({ success: false });
}

    
