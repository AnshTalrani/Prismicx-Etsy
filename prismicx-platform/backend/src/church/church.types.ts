/**
 * Church Types
 */

export interface Member {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    familyId?: string;
    membershipType: 'visitor' | 'member' | 'leader' | 'pastor';
    status: 'active' | 'inactive';
    discipleshipStage?: string;
    ministryTier?: string;
    lastAttendance?: string;
    givingCapacity?: string;
    attendanceRate?: string | number;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Donation {
    _id: string;
    memberId: string;
    amount: number;
    donationType: 'tithe' | 'offering' | 'building_fund' | 'missions' | 'other';
    notes?: string;
    createdAt: Date;
}

export interface ChurchEvent {
    _id: string;
    title: string;
    date: string;
    time?: string;
    location?: string;
    eventType: 'service' | 'small_group' | 'outreach' | 'conference' | 'youth';
    description?: string;
    createdAt: Date;
}
