import { Injectable, Logger, Inject } from '@nestjs/common';
import { Db, ObjectId } from 'mongodb';

@Injectable()
export class EtsyReviewsService {
    private readonly logger = new Logger(EtsyReviewsService.name);

    constructor(@Inject('MONGO_DB') private readonly db: Db) {}

    private get col() { return this.db.collection('etsy_reviews'); }

    async findAll(query: { rating?: string; status?: string; limit?: number; page?: number }) {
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
        const doc = { ...dto, status: dto.status ?? 'pending', createdAt: new Date().toISOString() };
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
        const total = await this.col.countDocuments();
        const ratingAgg = await this.col.aggregate([
            { $group: { _id: '$ratingValue', count: { $sum: 1 } } }
        ]).toArray();
        const totalRating = ratingAgg.reduce((sum, r) => sum + (r._id * r.count), 0);
        const avgRating = total > 0 ? (totalRating / total).toFixed(2) : '0.00';
        const unanswered = await this.col.countDocuments({ status: 'pending' });
        return { total, avgRating, unanswered };
    }
}
