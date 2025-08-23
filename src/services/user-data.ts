

'use server';

import { format } from "date-fns";

export interface User {
    id: string;
    username: string;
    password?: string; // Should be hashed in a real app
    role: 'admin' | 'dispatch';
    status: 'active' | 'inactive';
    lastLogin: string;
}

export interface Activity {
    id: string;
    user: string;
    action: string;
    timestamp: string;
    details?: string;
}

export interface UserActivityReport {
    totalActivities: number;
    incidentsHandled: number;
    techniciansAssigned: number;
    casesResolved: number;
    activities: Activity[];
}

// Mock user data - in a real application, this would come from a secure database
let users: User[] = [
    { id: 'usr_001', username: 'dispatch@123', role: 'dispatch', status: 'active', lastLogin: '2024-07-25 10:00 AM' },
    { id: 'usr_002', username: 'admin23', role: 'admin', status: 'active', lastLogin: '2024-07-25 11:30 AM' },
    { id: 'usr_003', username: 'tech_john', role: 'dispatch', status: 'active', lastLogin: '2024-07-24 08:00 PM' },
    { id: 'usr_004', username: 'inactive_user', role: 'dispatch', status: 'inactive', lastLogin: '2024-06-10 09:00 AM' },
];

let activities: Activity[] = [
    { id: 'act_001', user: 'admin23', action: 'Assigned Technician', details: 'Assigned tech_john to CASE-87654', timestamp: '2024-07-25 10:05 AM' },
    { id: 'act_002', user: 'dispatch@123', action: 'Updated Status', details: 'Changed CASE-87651 to "To be rechecked"', timestamp: '2024-07-25 09:45 AM' },
    { id: 'act_003', user: 'tech_john', action: 'User Login', timestamp: '2024-07-24 08:00 PM' },
    { id: 'act_004', user: 'dispatch@123', action: 'Viewed Report', details: 'Viewed details for CASE-87650', timestamp: '2024-07-24 04:30 PM'},
    { id: 'act_005', user: 'admin23', action: 'Deleted Dispatch User', details: 'Removed user "old_dispatch"', timestamp: '2024-07-23 02:00 PM' },
    { id: 'act_006', user: 'admin23', action: 'User Login', timestamp: '2024-07-25 11:30 AM' },
    { id: 'act_007', user: 'dispatch@123', action: 'Assigned Technician', details: 'Assigned Mary N. to CASE-87652', timestamp: '2024-07-26 11:00 AM'},
    { id: 'act_008', user: 'dispatch@123', action: 'Resolved Incident', details: 'Case CASE-87653 marked as resolved.', timestamp: '2024-07-26 11:05 AM'},

];

const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function addActivity(activityData: Omit<Activity, 'id' | 'timestamp'>) {
    await mockDelay(100);
    const newActivity: Activity = {
        ...activityData,
        id: `act_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: format(new Date(), 'yyyy-MM-dd h:mm a'),
    }
    activities.push(newActivity);
}

export async function getRecentActivities(): Promise<Activity[]> {
    await mockDelay(600);
    return Promise.resolve(activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
}

export async function deleteActivity(activityId: string): Promise<{ success: boolean }> {
    await mockDelay(300);
    const initialLength = activities.length;
    activities = activities.filter(a => a.id !== activityId);
    if (activities.length < initialLength) {
        return Promise.resolve({ success: true });
    }
    return Promise.resolve({ success: false });
}

export async function getUserActivityReport(username: string): Promise<UserActivityReport> {
    await mockDelay(400);
    const userActivities = activities.filter(act => act.user === username);

    const report: UserActivityReport = {
        totalActivities: userActivities.length,
        incidentsHandled: userActivities.filter(a => a.action.includes('Incident') || a.action.includes('Status') || a.action.includes('Assigned')).length,
        techniciansAssigned: userActivities.filter(a => a.action === 'Assigned Technician').length,
        casesResolved: userActivities.filter(a => a.action === 'Resolved Incident').length,
        activities: userActivities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    };
    
    return Promise.resolve(report);
}


export async function getUsers(): Promise<Omit<User, 'password'>[]> {
    await mockDelay(500);
    return Promise.resolve(users.map(({ password, ...user }) => user)); // Don't send password to client
}

export async function addUser(userData: Omit<User, 'id' | 'lastLogin'>): Promise<Omit<User, 'password'>> {
    await mockDelay(300);
    const newUser: User = {
        ...userData,
        id: `usr_${Math.random().toString(36).substr(2, 9)}`,
        lastLogin: 'Never',
    };
    users.push(newUser);
    const { password, ...userToReturn } = newUser;
    return Promise.resolve(userToReturn);
}

export async function updateUser(userId: string, updates: Partial<Omit<User, 'id' | 'lastLogin'>>): Promise<Omit<User, 'password'>> {
    await mockDelay(300);
    let userToUpdate = users.find(u => u.id === userId);
    if (userToUpdate) {
        // In a real app, handle password hashing if a new password is provided
        const { password, ...restOfUpdates } = updates;
        
        userToUpdate = { ...userToUpdate, ...restOfUpdates };
        
        if (password) {
            // Here you would hash the new password
            userToUpdate.password = password; 
        }

        users = users.map(u => (u.id === userId ? userToUpdate : u));

        const { password: pwd, ...userToReturn } = userToUpdate;
        return Promise.resolve(userToReturn);
    }
    throw new Error("User not found");
}

export async function deleteUser(userId: string, username: string): Promise<{ success: boolean }> {
    await mockDelay(300);
    const initialLength = users.length;
    // Attempt to delete from mock user list by ID
    users = users.filter(u => u.id !== userId);

    // Also attempt to delete from localStorage simulation by username
    if (typeof window !== 'undefined' && window.localStorage) {
        const signedUpUsers = JSON.parse(localStorage.getItem('signed_up_users') || '[]');
        const updatedSignedUpUsers = signedUpUsers.filter((u: any) => u.username !== username);
        localStorage.setItem('signed_up_users', JSON.stringify(updatedSignedUpUsers));
    }


    if (users.length < initialLength) {
        return Promise.resolve({ success: true });
    }
    // If not found by ID, it might be a consumer user, which isn't in the `users` array
    // The deletion logic in consumer-data will handle that part.
    return Promise.resolve({ success: true });
}
