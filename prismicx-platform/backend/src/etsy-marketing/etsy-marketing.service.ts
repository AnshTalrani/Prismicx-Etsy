import { Injectable, Logger, Inject } from '@nestjs/common';
import { Db, ObjectId } from 'mongodb';

@Injectable()
export class EtsyMarketingService {
    private readonly logger = new Logger(EtsyMarketingService.name);

    constructor(@Inject('MONGO_DB') private readonly db: Db) {}

    private get col() { return this.db.collection('etsy_marketing'); }

    async findAll(query: { status?: string; limit?: number; page?: number }) {
        const filter: any = {};
        if (query.status && query.status !== 'all') filter.status = query.status;
        const limit = query.limit ?? 50;
        const skip = ((query.page ?? 1) - 1) * limit;
        const [data, total] = await Promise.all([
            this.col.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
            this.col.countDocuments(filter),
        ]);
        return { data, total };
    }

    async findOne(id: string) {
        return this.col.findOne({ _id: new ObjectId(id as any) });
    }

    async create(dto: any) {
        const doc = { ...dto, status: dto.status ?? 'active', createdAt: new Date().toISOString() };
        const res = await this.col.insertOne(doc);
        return { ...doc, _id: res.insertedId };
    }

    async update(id: string, dto: any) {
        return this.col.findOneAndUpdate(
            { _id: new ObjectId(id as any) },
            { $set: { ...dto, updatedAt: new Date().toISOString() } },
            { returnDocument: 'after' }
        );
    }

    async delete(id: string) {
        const res = await this.col.deleteOne({ _id: new ObjectId(id as any) });
        return res.deletedCount === 1;
    }

    async getStats() {
        const all = await this.col.find().toArray();
        const totalSpend = all.reduce((sum, c) => sum + (parseFloat(String(c.spend || '0').replace('$', '')) || 0), 0);
        const totalRevenue = all.reduce((sum, c) => sum + (parseFloat(String(c.revenue || '0').replace('$', '')) || 0), 0);
        const roas = totalSpend > 0 ? (totalRevenue / totalSpend).toFixed(1) : '0.0';
        return { totalCampaigns: all.length, totalSpend, totalRevenue, roas };
    }
}
