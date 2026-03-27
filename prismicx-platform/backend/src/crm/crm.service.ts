import { Injectable, Logger, Inject } from '@nestjs/common';
import { Db, ObjectId } from 'mongodb';
import {
    Contact, ContactCreateDto, ContactUpdateDto,
    Deal, DealCreateDto, DealUpdateDto,
    Activity, ActivityCreateDto,
    CRMDashboardStats, PaginationQuery, PaginatedResult,
} from './crm.types';

@Injectable()
export class CrmService {
    private readonly logger = new Logger(CrmService.name);

    constructor(
        @Inject('MONGO_DB') private readonly db: Db,
    ) {}

    // ─── Contacts ──────────────────────────────────────────────────────

    async getContacts(query: PaginationQuery = {}): Promise<PaginatedResult<Contact>> {
        const page = query.page || 1;
        const limit = query.limit || 10;
        const skip = (page - 1) * limit;

        const filter: any = {};

        if (query.search) {
            filter.$or = [
                { name: { $regex: query.search, $options: 'i' } },
                { email: { $regex: query.search, $options: 'i' } },
                { company: { $regex: query.search, $options: 'i' } },
            ];
        }

        if (query.status) {
            filter.status = query.status;
        }

        const sortDir = query.sortDirection === 'desc' ? -1 : 1;
        const sortField = query.sort || '_id';
        const sortQuery: any = { [sortField]: sortDir };

        try {
            const collection = this.db.collection('crm_contacts');
            const [data, total] = await Promise.all([
                collection.find(filter).sort(sortQuery).skip(skip).limit(limit).toArray(),
                collection.countDocuments(filter),
            ]);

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
        try {
            const result = await this.db.collection('crm_contacts').findOne({ _id: new ObjectId(id as any) });
            return result ? this.mapContact(result) : null;
        } catch {
            return null;
        }
    }

    async createContact(dto: ContactCreateDto): Promise<Contact> {
        const doc = {
            ...dto,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        const result = await this.db.collection('crm_contacts').insertOne(doc);
        return this.mapContact({ ...doc, _id: result.insertedId });
    }

    async updateContact(id: string, dto: ContactUpdateDto): Promise<Contact | null> {
        try {
            const updateDoc = {
                ...dto,
                updatedAt: new Date().toISOString(),
            };
            const result = await this.db.collection('crm_contacts').findOneAndUpdate(
                { _id: new ObjectId(id as any) },
                { $set: updateDoc },
                { returnDocument: 'after' }
            );
            return result ? this.mapContact(result) : null;
        } catch {
            return null;
        }
    }

    async deleteContact(id: string): Promise<boolean> {
        try {
            const result = await this.db.collection('crm_contacts').deleteOne({ _id: new ObjectId(id as any) });
            return result.deletedCount === 1;
        } catch {
            return false;
        }
    }

    private mapContact(raw: any): Contact {
        return {
            _id: String(raw._id),
            id: String(raw._id) as any,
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
        const filter = stage ? { stage } : {};
        const result = await this.db.collection('crm_deals').find(filter).toArray();
        return result.map(this.mapDeal);
    }

    async createDeal(dto: DealCreateDto): Promise<Deal> {
        const doc = {
            ...dto,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        const result = await this.db.collection('crm_deals').insertOne(doc);
        return this.mapDeal({ ...doc, _id: result.insertedId });
    }

    async updateDeal(id: string, dto: DealUpdateDto): Promise<Deal | null> {
        try {
            const updateDoc = {
                ...dto,
                updatedAt: new Date().toISOString(),
            };
            const result = await this.db.collection('crm_deals').findOneAndUpdate(
                { _id: new ObjectId(id as any) },
                { $set: updateDoc },
                { returnDocument: 'after' }
            );
            return result ? this.mapDeal(result) : null;
        } catch {
            return null;
        }
    }

    private mapDeal(raw: any): Deal {
        return {
            _id: String(raw._id),
            id: String(raw._id) as any,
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
        const filter: any = {};
        if (contactId) filter.contactId = contactId;
        if (dealId) filter.dealId = dealId;

        const result = await this.db.collection('crm_activities')
            .find(filter)
            .sort({ _id: -1 })
            .limit(50)
            .toArray();

        return result.map(this.mapActivity);
    }

    async createActivity(dto: ActivityCreateDto): Promise<Activity> {
        const doc = {
            ...dto,
            contactId: dto.contactId ? String(dto.contactId) : undefined,
            dealId: dto.dealId ? String(dto.dealId) : undefined,
            createdAt: new Date().toISOString(),
        };
        const result = await this.db.collection('crm_activities').insertOne(doc);
        return this.mapActivity({ ...doc, _id: result.insertedId });
    }

    private mapActivity(raw: any): Activity {
        return {
            _id: String(raw._id),
            id: String(raw._id) as any,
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
        try {
            const [contacts, deals, activities] = await Promise.all([
                this.db.collection('crm_contacts').find().toArray(),
                this.db.collection('crm_deals').find().toArray(),
                this.db.collection('crm_activities').find().sort({ _id: -1 }).limit(10).toArray(),
            ]);

            const totalContacts = contacts.length;
            const totalLeads = contacts.filter((c: any) => c.status === 'lead').length;
            const qualifiedLeads = contacts.filter((c: any) => c.status === 'qualified').length;

            const totalDeals = deals.length;
            const wonDeals = deals.filter((d: any) => d.stage === 'won');
            const dealsWonValue = wonDeals.reduce((sum: number, d: any) => sum + (d.value || 0), 0);
            const dealsWonCount = wonDeals.length;

            const convertedCount = contacts.filter((c: any) => c.status === 'customer').length;
            const conversionRate = totalContacts > 0 ? Math.round((convertedCount / totalContacts) * 100) : 0;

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
                recentActivities: activities.map(this.mapActivity),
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
        // Assume seeding is handled by external scripts, so we just return stats
        return { contacts: 0, deals: 0, activities: 0 };
    }
}
