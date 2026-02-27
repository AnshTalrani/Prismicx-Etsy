/**
 * CRM Service — NocoBase Backend
 * 
 * Core business logic for the CRM plugin module.
 * Proxies all operations through the NocoBase REST API instead of direct MongoDB.
 */

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import {
    Contact, ContactCreateDto, ContactUpdateDto,
    Deal, DealCreateDto, DealUpdateDto,
    Activity, ActivityCreateDto,
    CRMDashboardStats, PaginationQuery, PaginatedResult,
} from './crm.types';

@Injectable()
export class CrmService implements OnModuleInit {
    private readonly logger = new Logger(CrmService.name);
    private token: string | null = null;

    private get baseUrl(): string {
        return process.env.NOCOBASE_URL || 'http://localhost:13000';
    }

    private get adminEmail(): string {
        return process.env.NOCOBASE_ADMIN_EMAIL || 'admin@nocobase.com';
    }

    private get adminPassword(): string {
        return process.env.NOCOBASE_ADMIN_PASSWORD || 'admin123';
    }

    async onModuleInit() {
        try {
            await this.authenticate();
            this.logger.log(`CRM Service connected to NocoBase at ${this.baseUrl}`);
        } catch (error) {
            this.logger.warn(`CRM Service: NocoBase connection failed (${(error as Error).message}). CRM will operate in demo mode.`);
        }
    }

    // ─── Auth ──────────────────────────────────────────────────────────
    private async authenticate(): Promise<void> {
        const res = await this.request('/api/auth:signIn', 'POST', {
            account: this.adminEmail,
            password: this.adminPassword,
        }, false);
        if (!res?.data?.token) {
            throw new Error('NocoBase auth failed');
        }
        this.token = res.data.token;
    }

    private async request(path: string, method = 'GET', body?: any, useAuth = true): Promise<any> {
        // Lazy auth: if token is missing, try to authenticate now (handles backend
        // starting before NocoBase is ready).
        if (useAuth && !this.token) {
            try {
                await this.authenticate();
            } catch (err) {
                this.logger.warn('Lazy auth failed, NocoBase may not be ready yet');
                throw err;
            }
        }

        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (useAuth && this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const url = `${this.baseUrl}${path}`;

        try {
            const res = await fetch(url, {
                method,
                headers,
                body: body ? JSON.stringify(body) : undefined,
            });

            if (res.status === 401 && useAuth) {
                // Token expired, re-authenticate
                await this.authenticate();
                headers['Authorization'] = `Bearer ${this.token}`;
                const retry = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
                return await retry.json();
            }

            return await res.json();
        } catch (error) {
            this.logger.error(`NocoBase request failed: ${method} ${path}`, (error as Error).message);
            throw error;
        }
    }

    private get isConnected(): boolean {
        // Always return true — the request() method handles lazy authentication
        // automatically when the token is missing. This allows the service to
        // recover if NocoBase wasn't ready when the module initialized.
        return true;
    }

    // ─── Contacts ──────────────────────────────────────────────────────

    async getContacts(query: PaginationQuery = {}): Promise<PaginatedResult<Contact>> {
        if (!this.isConnected) return { data: [], total: 0, page: 1, limit: 10, totalPages: 0 };

        const page = query.page || 1;
        const limit = query.limit || 10;
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('pageSize', String(limit));

        if (query.search) {
            // NocoBase filter format for "or" search across fields
            params.set('filter', JSON.stringify({
                $or: [
                    { name: { $includes: query.search } },
                    { email: { $includes: query.search } },
                    { company: { $includes: query.search } },
                ],
            }));
        }

        if (query.status) {
            const currentFilter = params.get('filter');
            const filterObj = currentFilter ? JSON.parse(currentFilter) : {};
            filterObj.status = query.status;
            params.set('filter', JSON.stringify(filterObj));
        }

        if (query.sort) {
            const dir = query.sortDirection === 'desc' ? '-' : '';
            // NocoBase uses sort[0]=field array notation; -createdAt is not sortable
            // on user-created collections, so we map createdAt → id
            const field = query.sort === 'createdAt' || query.sort === 'updatedAt' ? 'id' : query.sort;
            params.set('sort[0]', `${dir}${field}`);
        } else {
            params.set('sort[0]', '-id'); // newest first
        }

        try {
            const result = await this.request(`/api/contacts:list?${params.toString()}`);
            if (result?.errors) {
                // Sort field might not exist — retry without sort
                this.logger.warn(`contacts:list failed with sort, retrying without: ${result.errors[0]?.message}`);
                params.delete('sort');
                const retry = await this.request(`/api/contacts:list?${params.toString()}`);
                const data = retry?.data || [];
                const total = retry?.meta?.count || data.length;
                return { data: data.map(this.mapContact), total, page, limit, totalPages: Math.ceil(total / limit) };
            }
            const data = result?.data || [];
            const total = result?.meta?.count || data.length;

            return {
                data: data.map(this.mapContact),
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            };
        } catch (error) {
            this.logger.error(`getContacts failed: ${(error as Error).message}`);
            return { data: [], total: 0, page, limit, totalPages: 0 };
        }
    }

    async getContact(id: string): Promise<Contact | null> {
        if (!this.isConnected) return null;
        const result = await this.request(`/api/contacts:get?filterByTk=${id}`);
        return result?.data ? this.mapContact(result.data) : null;
    }

    async createContact(dto: ContactCreateDto): Promise<Contact> {
        const result = await this.request('/api/contacts:create', 'POST', dto);
        return this.mapContact(result.data);
    }

    async updateContact(id: string, dto: ContactUpdateDto): Promise<Contact | null> {
        const result = await this.request(`/api/contacts:update?filterByTk=${id}`, 'POST', dto);
        return result?.data ? this.mapContact(result.data) : null;
    }

    async deleteContact(id: string): Promise<boolean> {
        const result = await this.request(`/api/contacts:destroy?filterByTk=${id}`, 'POST');
        return !!result?.data;
    }

    private mapContact(raw: any): Contact {
        return {
            _id: String(raw.id),
            id: raw.id,
            name: raw.name || '',
            email: raw.email || '',
            phone: raw.phone || '',
            company: raw.company || '',
            status: raw.status || 'lead',
            tags: raw.tags || [],
            source: raw.source || '',
            score: raw.score || 0,
            notes: raw.notes || '',
            createdAt: raw.createdAt || new Date().toISOString(),
            updatedAt: raw.updatedAt || new Date().toISOString(),
        };
    }

    // ─── Deals ──────────────────────────────────────────────────────────

    async getDeals(stage?: string): Promise<Deal[]> {
        if (!this.isConnected) return [];

        const params = new URLSearchParams();
        params.set('pageSize', '100');
        if (stage) {
            params.set('filter', JSON.stringify({ stage }));
        }

        const result = await this.request(`/api/deals:list?${params.toString()}`);
        return (result?.data || []).map(this.mapDeal);
    }

    async createDeal(dto: DealCreateDto): Promise<Deal> {
        const result = await this.request('/api/deals:create', 'POST', dto);
        return this.mapDeal(result.data);
    }

    async updateDeal(id: string, dto: DealUpdateDto): Promise<Deal | null> {
        const result = await this.request(`/api/deals:update?filterByTk=${id}`, 'POST', dto);
        return result?.data ? this.mapDeal(result.data) : null;
    }

    private mapDeal(raw: any): Deal {
        return {
            _id: String(raw.id),
            id: raw.id,
            title: raw.title || '',
            value: raw.value || 0,
            stage: raw.stage || 'new',
            contactId: raw.contactId ? String(raw.contactId) : undefined,
            probability: raw.probability || 0,
            expectedCloseDate: raw.expectedCloseDate,
            notes: raw.notes || '',
            createdAt: raw.createdAt || new Date().toISOString(),
            updatedAt: raw.updatedAt || new Date().toISOString(),
        };
    }

    // ─── Activities ──────────────────────────────────────────────────────

    async getActivities(contactId?: string, dealId?: string): Promise<Activity[]> {
        if (!this.isConnected) return [];

        const params = new URLSearchParams();
        params.set('pageSize', '50');
        params.set('sort[0]', '-id'); // newest first; -createdAt not supported by NocoBase for user collections

        const filter: Record<string, any> = {};
        if (contactId) filter.contactId = Number(contactId);
        if (dealId) filter.dealId = Number(dealId);
        if (Object.keys(filter).length > 0) {
            params.set('filter', JSON.stringify(filter));
        }

        const result = await this.request(`/api/activities:list?${params.toString()}`);
        return (result?.data || []).map(this.mapActivity);
    }

    async createActivity(dto: ActivityCreateDto): Promise<Activity> {
        const result = await this.request('/api/activities:create', 'POST', {
            ...dto,
            contactId: dto.contactId ? Number(dto.contactId) : undefined,
            dealId: dto.dealId ? Number(dto.dealId) : undefined,
        });
        return this.mapActivity(result.data);
    }

    private mapActivity(raw: any): Activity {
        return {
            _id: String(raw.id),
            id: raw.id,
            type: raw.type || 'note',
            description: raw.description || '',
            actor: raw.actor || '',
            contactId: raw.contactId ? String(raw.contactId) : undefined,
            dealId: raw.dealId ? String(raw.dealId) : undefined,
            createdAt: raw.createdAt || new Date().toISOString(),
        };
    }

    // ─── Dashboard Stats ──────────────────────────────────────────────────

    async getDashboardStats(): Promise<CRMDashboardStats> {
        if (!this.isConnected) {
            return this.fallbackStats();
        }

        try {
            // Fetch all contacts
            const contactsResult = await this.request('/api/contacts:list?pageSize=500');
            const contacts = contactsResult?.data || [];

            // Fetch all deals
            const dealsResult = await this.request('/api/deals:list?pageSize=500');
            const deals = dealsResult?.data || [];

            // Fetch recent activities (sort[0]=-id = newest first)
            const activitiesResult = await this.request('/api/activities:list?pageSize=10&sort%5B0%5D=-id');
            const activities = (activitiesResult?.data || []).map(this.mapActivity);

            // Compute stats
            const totalContacts = contacts.length;
            const totalLeads = contacts.filter((c: any) => c.status === 'lead').length;
            const qualifiedLeads = contacts.filter((c: any) => c.status === 'qualified').length;

            const totalDeals = deals.length;
            const wonDeals = deals.filter((d: any) => d.stage === 'won');
            const dealsWonValue = wonDeals.reduce((sum: number, d: any) => sum + (d.value || 0), 0);
            const dealsWonCount = wonDeals.length;

            const convertedCount = contacts.filter((c: any) => c.status === 'customer').length;
            const conversionRate = totalContacts > 0 ? Math.round((convertedCount / totalContacts) * 100) : 0;

            // Pipeline breakdown
            const stageMap: Record<string, { count: number; value: number }> = {};
            for (const deal of deals) {
                const stage = deal.stage || 'new';
                if (!stageMap[stage]) stageMap[stage] = { count: 0, value: 0 };
                stageMap[stage].count++;
                stageMap[stage].value += deal.value || 0;
            }
            const pipelineBreakdown = Object.entries(stageMap).map(([stage, data]) => ({
                stage,
                count: data.count,
                value: data.value,
            }));

            // Lead sources
            const sourceMap: Record<string, number> = {};
            for (const contact of contacts) {
                const src = contact.source || 'Unknown';
                sourceMap[src] = (sourceMap[src] || 0) + 1;
            }
            const leadSources = Object.entries(sourceMap)
                .map(([source, count]) => ({ source, count }))
                .sort((a, b) => b.count - a.count);

            return {
                totalContacts,
                totalLeads,
                qualifiedLeads,
                totalDeals,
                dealsWonValue,
                dealsWonCount,
                conversionRate,
                recentActivities: activities,
                pipelineBreakdown,
                leadSources,
            };
        } catch (error) {
            this.logger.error('Failed to compute dashboard stats', (error as Error).message);
            return this.fallbackStats();
        }
    }

    private fallbackStats(): CRMDashboardStats {
        return {
            totalContacts: 0,
            totalLeads: 0,
            qualifiedLeads: 0,
            totalDeals: 0,
            dealsWonValue: 0,
            dealsWonCount: 0,
            conversionRate: 0,
            recentActivities: [],
            pipelineBreakdown: [],
            leadSources: [],
        };
    }

    // ─── Seed Demo Data ──────────────────────────────────────────────────

    async seedDemoData(): Promise<{ contacts: number; deals: number; activities: number }> {
        if (!this.isConnected) {
            throw new Error('Not connected to NocoBase');
        }

        // Check for existing data
        const existing = await this.request('/api/contacts:list?pageSize=1');
        if (existing?.data?.length > 0) {
            return { contacts: 0, deals: 0, activities: 0 };
        }

        const contacts = [
            { name: 'Sarah Chen', email: 'sarah@techcorp.io', phone: '+1-555-0101', company: 'TechCorp', status: 'customer', source: 'Website', score: 92, tags: ['enterprise', 'tech'] },
            { name: 'James Wilson', email: 'james@startupxyz.com', phone: '+1-555-0102', company: 'StartupXYZ', status: 'qualified', source: 'Referral', score: 78, tags: ['startup'] },
            { name: 'Maria Garcia', email: 'maria@innovate.co', phone: '+1-555-0103', company: 'Innovate Co', status: 'lead', source: 'LinkedIn', score: 65, tags: ['saas'] },
            { name: 'Alex Kumar', email: 'alex@megaent.com', phone: '+1-555-0104', company: 'MegaEnterprise', status: 'customer', source: 'Event', score: 88, tags: ['enterprise'] },
            { name: 'Emily Davis', email: 'emily@cloudnine.io', phone: '+1-555-0105', company: 'CloudNine', status: 'qualified', source: 'Social', score: 71, tags: ['cloud'] },
        ];

        for (const c of contacts) {
            await this.request('/api/contacts:create', 'POST', c);
        }

        const deals = [
            { title: 'TechCorp Enterprise', value: 45000, stage: 'won', contactId: 1, probability: 100 },
            { title: 'StartupXYZ Platform', value: 12000, stage: 'proposal', contactId: 2, probability: 60 },
            { title: 'Innovate Co Pilot', value: 7500, stage: 'new', contactId: 3, probability: 20 },
            { title: 'MegaEnt Expansion', value: 78000, stage: 'negotiation', contactId: 4, probability: 75 },
            { title: 'CloudNine Starter', value: 15000, stage: 'qualified', contactId: 5, probability: 45 },
        ];

        for (const d of deals) {
            await this.request('/api/deals:create', 'POST', d);
        }

        const activityTypes = ['email', 'call', 'meeting', 'note', 'task'];
        for (let i = 0; i < 10; i++) {
            await this.request('/api/activities:create', 'POST', {
                type: activityTypes[i % activityTypes.length],
                description: `Demo activity ${i + 1}`,
                actor: 'System',
                contactId: (i % 5) + 1,
            });
        }

        return { contacts: contacts.length, deals: deals.length, activities: 10 };
    }
}
