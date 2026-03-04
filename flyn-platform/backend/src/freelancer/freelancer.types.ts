/**
 * Freelancer Types
 */

export interface Project {
    _id: string;
    title: string;
    clientName: string;
    clientEmail?: string;
    budget?: number;
    deadline?: string;
    status: 'draft' | 'active' | 'paused' | 'completed';
    description?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface TimeEntry {
    _id: string;
    projectId: string;
    hours: number;
    description: string;
    date: string;
    billable: boolean;
    createdAt: Date;
}

export interface Invoice {
    _id: string;
    projectId: string;
    amount: number;
    dueDate: string;
    description?: string;
    status: 'draft' | 'sent' | 'paid' | 'overdue';
    createdAt: Date;
}
