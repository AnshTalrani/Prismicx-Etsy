/**
 * CRM Plugin - Type Definitions
 * 
 * Core entity types for the CRM module.
 * These types define the data model for contacts, deals, pipelines, and activities.
 */

// ============================================================================
// CONTACT
// ============================================================================

export type ContactStatus = 'lead' | 'qualified' | 'customer' | 'churned' | 'inactive';

export interface Contact {
    _id?: string;
    id?: number;
    name: string;
    email: string;
    phone?: string;
    company?: string;
    status: ContactStatus;
    tags?: string[];
    source?: string;
    owner?: string;
    score?: number;             // Lead score (0-100)
    customFields?: Record<string, unknown>;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;           // Soft delete
}

export interface ContactCreateDto {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    status?: ContactStatus;
    tags?: string[];
    source?: string;
    owner?: string;
    notes?: string;
    customFields?: Record<string, unknown>;
}

export interface ContactUpdateDto {
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    status?: ContactStatus;
    tags?: string[];
    source?: string;
    owner?: string;
    score?: number;
    notes?: string;
    customFields?: Record<string, unknown>;
}

// ============================================================================
// DEAL
// ============================================================================

export type DealStage = 'new' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';

export interface Deal {
    _id?: string;
    id?: number;
    title: string;
    value: number;              // Dollar amount
    stage: DealStage;
    contactId: string;          // Reference to Contact
    contactName?: string;       // Denormalized for display
    probability?: number;       // Win probability (0-100)
    expectedCloseDate?: Date;
    owner?: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface DealCreateDto {
    title: string;
    value: number;
    stage?: DealStage;
    contactId: string;
    contactName?: string;
    probability?: number;
    expectedCloseDate?: string;
    owner?: string;
    notes?: string;
}

export interface DealUpdateDto {
    title?: string;
    value?: number;
    stage?: DealStage;
    probability?: number;
    expectedCloseDate?: string;
    owner?: string;
    notes?: string;
}

// ============================================================================
// PIPELINE
// ============================================================================

export interface PipelineStage {
    id: string;
    name: string;
    order: number;
    color?: string;
}

export interface Pipeline {
    _id?: string;
    name: string;
    stages: PipelineStage[];
    isDefault: boolean;
    createdAt: Date;
}

// ============================================================================
// ACTIVITY
// ============================================================================

export type ActivityType = 'email' | 'call' | 'meeting' | 'note' | 'task' | 'deal_update';

export interface Activity {
    _id?: string;
    id?: number;
    type: ActivityType;
    contactId?: string;
    dealId?: string;
    description: string;
    actor: string;
    metadata?: Record<string, unknown>;
    createdAt: Date;
}

export interface ActivityCreateDto {
    type: ActivityType;
    contactId?: string;
    dealId?: string;
    description: string;
    actor?: string;
    metadata?: Record<string, unknown>;
}

// ============================================================================
// DASHBOARD / QUERY
// ============================================================================

export interface CRMDashboardStats {
    totalContacts: number;
    totalLeads: number;
    qualifiedLeads: number;
    totalDeals: number;
    dealsWonValue: number;
    dealsWonCount: number;
    conversionRate: number;     // % of leads converted to customers
    recentActivities: Activity[];
    pipelineBreakdown: { stage: string; count: number; value: number }[];
    leadSources: { source: string; count: number }[];
}

export interface PaginationQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: ContactStatus;
    sort?: string;
    sortDirection?: 'asc' | 'desc';
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
