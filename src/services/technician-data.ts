
'use server';

import { format } from "date-fns";

export interface Technician {
    id: string;
    name: string;
    specialization: 'General' | 'Metering' | 'Network' | 'High-Voltage';
    status: 'active' | 'inactive';
    email?: string;
    phoneNumber?: string;
    password?: string;
}

// Mock technician data - in a real application, this would come from a secure database
let technicians: Technician[] = [
    { id: 'tech_001', name: 'technician@1234', specialization: 'Metering', status: 'active', email: 'john.k@reg.rw', phoneNumber: '0788123456', password: '@Technician1234' },
    { id: 'tech_002', name: 'Mary N.', specialization: 'Network', status: 'active', email: 'mary.n@reg.rw', phoneNumber: '0788234567', password: 'password123' },
    { id: 'tech_003', name: 'Peter M.', specialization: 'General', status: 'active', email: 'peter.m@reg.rw', phoneNumber: '0788345678', password: 'password123' },
    { id: 'tech_004', name: 'Grace I.', specialization: 'High-Voltage', status: 'inactive', email: 'grace.i@reg.rw', phoneNumber: '0788456789', password: 'password123' },
];


const mockDelay = (ms: number) => new Promise(res => setTimeout(res, ms));


export async function getTechnicians(): Promise<Technician[]> {
    await mockDelay(500);
    return Promise.resolve(technicians);
}

export async function getTechnicianByName(name: string): Promise<Technician | undefined> {
    await mockDelay(100);
    return Promise.resolve(technicians.find(t => t.name === name));
}

export async function addTechnician(technicianData: Omit<Technician, 'id'>): Promise<Technician> {
    await mockDelay(300);
    const newTechnician: Technician = {
        ...technicianData,
        id: `tech_${Math.random().toString(36).substr(2, 9)}`,
    };
    technicians.push(newTechnician);
    return Promise.resolve(newTechnician);
}

export async function updateTechnician(technicianId: string, updates: Partial<Omit<Technician, 'id'>>): Promise<Technician> {
    await mockDelay(300);
    let technicianToUpdate = technicians.find(u => u.id === technicianId);
    if (technicianToUpdate) {
        technicianToUpdate = { ...technicianToUpdate, ...updates };
        technicians = technicians.map(u => (u.id === technicianId ? technicianToUpdate : u));
        return Promise.resolve(technicianToUpdate);
    }
    throw new Error("Technician not found");
}

export async function deleteTechnician(technicianId: string): Promise<{ success: boolean }> {
    await mockDelay(300);
    const initialLength = technicians.length;
    technicians = technicians.filter(u => u.id !== technicianId);
    if (technicians.length < initialLength) {
        return Promise.resolve({ success: true });
    }
    throw new Error("Technician not found or could not be deleted.");
}
