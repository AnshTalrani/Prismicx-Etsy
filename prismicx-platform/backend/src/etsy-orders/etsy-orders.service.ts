import { Injectable, Logger, Inject } from '@nestjs/common';
import { Db, ObjectId } from 'mongodb';

@Injectable()
export class EtsyOrdersService {
    private readonly logger = new Logger(EtsyOrdersService.name);

    constructor(@Inject('MONGO_DB') private readonly db: Db) {}

    private get col() { return this.db.collection('etsy_orders'); }

    async findAll(query: { status?: string; search?: string; limit?: number; page?: number }) {
        const filter: any = {};
        if (query.status && query.status !== 'all') filter.status = query.status;
        if (query.search) {
            filter.$or = [
                { customerName: { $regex: query.search, $options: 'i' } },
                { orderId: { $regex: query.search, $options: 'i' } },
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
        const doc = { ...dto, status: dto.status ?? 'pending', createdAt: new Date().toISOString() };
        const res = await this.col.insertOne(doc);
        return { ...doc, _id: res.insertedId };
    }

    async update(id: string, dto: any) {
        const res = await this.col.findOneAndUpdate(
            { _id: new ObjectId(id as any) },
            { $set: { ...dto, updatedAt: new Date().toISOString() } },
            { returnDocument: 'after' }
        );
        return res;
    }

    async delete(id: string) {
        const res = await this.col.deleteOne({ _id: new ObjectId(id as any) });
        return res.deletedCount === 1;
    }

    async getStats() {
        const [total, pending, shipped, completed] = await Promise.all([
            this.col.countDocuments(),
            this.col.countDocuments({ status: 'pending' }),
            this.col.countDocuments({ status: 'shipped' }),
            this.col.countDocuments({ status: 'completed' }),
        ]);
        const revenueAgg = await this.col.aggregate([
            { $project: { amount: { $toDouble: { $replaceAll: { input: { $ifNull: ['$total', '0'] }, find: '$', replacement: '' } } } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]).toArray();
        const revenue = revenueAgg[0]?.total ?? 0;
        return { total, pending, shipped, completed, revenue };
    }
}
