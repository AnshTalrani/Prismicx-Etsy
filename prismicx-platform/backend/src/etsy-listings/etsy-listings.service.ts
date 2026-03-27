import { Injectable, Logger, Inject } from '@nestjs/common';
import { Db, ObjectId } from 'mongodb';

@Injectable()
export class EtsyListingsService {
    private readonly logger = new Logger(EtsyListingsService.name);

    constructor(@Inject('MONGO_DB') private readonly db: Db) {}

    private get col() { return this.db.collection('etsy_listings'); }

    async findAll(query: { status?: string; search?: string; limit?: number; page?: number }) {
        const filter: any = {};
        if (query.status && query.status !== 'all') filter.status = query.status;
        if (query.search) {
            filter.$or = [
                { title: { $regex: query.search, $options: 'i' } },
                { sku: { $regex: query.search, $options: 'i' } },
            ];
        }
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
        const doc = { ...dto, status: dto.status ?? 'active', views: 0, sales: 0, createdAt: new Date().toISOString() };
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
        const [total, active, inactive] = await Promise.all([
            this.col.countDocuments(),
            this.col.countDocuments({ status: 'active' }),
            this.col.countDocuments({ status: 'inactive' }),
        ]);
        const viewsAgg = await this.col.aggregate([{ $group: { _id: null, totalViews: { $sum: '$views' }, totalSales: { $sum: '$sales' } } }]).toArray();
        return { total, active, inactive, totalViews: viewsAgg[0]?.totalViews ?? 0, totalSales: viewsAgg[0]?.totalSales ?? 0 };
    }
}
