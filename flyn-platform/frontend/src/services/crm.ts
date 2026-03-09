/**
 * CRM Frontend Service
 * 
 * Wraps the /api/crm/* endpoints for use in React components.
 */

const API_BASE = import.meta.env.VITE_API_URL || 'https://pjpmzvu7wn.us-east-1.awsapprunner.com';
console.log('[CRM Service] Using API_BASE:', API_BASE);

export interface Contact {
    _id?: string;
    id?: number;
    name: string;
    email: string;
    phone?: string;
    company?: string;
    status: 'lead' | 'qualified' | 'customer' | 'churned' | 'inactive';
    tags?: string[];
    source?: string;
    owner?: string;
    score?: number;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Deal {
    _id?: string;
    id?: number;
    title: string;
    value: number;
    stage: 'new' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';
    contactId: string;
    contactName?: string;
    probability?: number;
    expectedCloseDate?: string;
    owner?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Activity {
    _id?: string;
    id?: number;
    type: 'email' | 'call' | 'meeting' | 'note' | 'task' | 'deal_update';
    contactId?: string;
    dealId?: string;
    description: string;
    actor: string;
    createdAt: string;
}

export interface CRMDashboardStats {
    totalContacts: number;
    totalLeads: number;
    qualifiedLeads: number;
    totalDeals: number;
    dealsWonValue: number;
    dealsWonCount: number;
    conversionRate: number;
    recentActivities: Activity[];
    pipelineBreakdown: { stage: string; count: number; value: number }[];
    leadSources: { source: string; count: number }[];
}

export interface PaginatedResult<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
    });

    if (!res.ok) {
        throw new Error(`CRM API error: ${res.status} ${res.statusText}`);
    }

    return res.json();
}

// ============================================================================
// CONTACTS
// ============================================================================

export async function getContacts(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
}): Promise<PaginatedResult<Contact>> {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.search) query.set('search', params.search);
    if (params?.status) query.set('status', params.status);

    const qs = query.toString();
    return request(`/api/crm/contacts${qs ? `?${qs}` : ''}`);
}

export async function getContact(id: string): Promise<Contact> {
    return request(`/api/crm/contacts/${id}`);
}

export async function createContact(data: Partial<Contact>): Promise<Contact> {
    return request('/api/crm/contacts', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export async function updateContact(id: string, data: Partial<Contact>): Promise<Contact> {
    return request(`/api/crm/contacts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

export async function deleteContact(id: string): Promise<{ success: boolean }> {
    return request(`/api/crm/contacts/${id}`, { method: 'DELETE' });
}

// ============================================================================
// DEALS
// ============================================================================

export async function getDeals(stage?: string): Promise<Deal[]> {
    const qs = stage ? `?stage=${stage}` : '';
    return request(`/api/crm/deals${qs}`);
}

export async function createDeal(data: Partial<Deal>): Promise<Deal> {
    return request('/api/crm/deals', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export async function updateDeal(id: string, data: Partial<Deal>): Promise<Deal> {
    return request(`/api/crm/deals/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

// ============================================================================
// ACTIVITIES
// ============================================================================

export async function getActivities(contactId?: string, dealId?: string): Promise<Activity[]> {
    const query = new URLSearchParams();
    if (contactId) query.set('contactId', contactId);
    if (dealId) query.set('dealId', dealId);
    const qs = query.toString();
    return request(`/api/crm/activities${qs ? `?${qs}` : ''}`);
}

export async function createActivity(data: Partial<Activity>): Promise<Activity> {
    return request('/api/crm/activities', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

// ============================================================================
// DASHBOARD
// ============================================================================

export async function getDashboardStats(): Promise<CRMDashboardStats> {
    return request('/api/crm/dashboard');
}

// ============================================================================
// SEED
// ============================================================================

export async function seedDemoData(): Promise<{ success: boolean; contacts: number; deals: number; activities: number }> {
    return request('/api/crm/seed', { method: 'POST' });
}
