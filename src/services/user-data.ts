
'use server';

export interface User {
    id: string;
    username: string;
    password?: string; // Should be hashed in a real app
    role: 'admin' | 'dispatch';
    status: 'active' | 'inactive';
    lastLogin: string;
}

// Mock user data - in a real application, this would come from a secure database
let users: User[] = [
    { id: 'usr_001', username: 'dispatch@123', role: 'dispatch', status: 'active', lastLogin: '2024-07-25 10:00 AM' },
    { id: 'usr_002', username: 'admin23', role: 'admin', status: 'active', lastLogin: '2024-07-25 11:30 AM' },
    { id: 'usr_003', username: 'tech_john', role: 'dispatch', status: 'active', lastLogin: '2024-07-24 08:00 PM' },
    { id: 'usr_004', username: 'inactive_user', role: 'dispatch', status: 'inactive', lastLogin: '2024-06-10 09:00 AM' },
];

const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function getUsers(): Promise<User[]> {
    await mockDelay(500);
    return Promise.resolve(users.map(({ password, ...user }) => user)); // Don't send password to client
}

export async function addUser(userData: Omit<User, 'id' | 'lastLogin'>): Promise<User> {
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

export async function updateUser(userId: string, updates: Partial<Omit<User, 'id' | 'lastLogin'>>): Promise<User> {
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

export async function deleteUser(userId: string): Promise<{ success: boolean }> {
    await mockDelay(300);
    const initialLength = users.length;
    users = users.filter(u => u.id !== userId);
    if (users.length < initialLength) {
        return Promise.resolve({ success: true });
    }
    throw new Error("User not found or could not be deleted.");
}
