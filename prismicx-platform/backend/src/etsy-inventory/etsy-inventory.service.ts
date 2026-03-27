import { Injectable, Logger, Inject } from '@nestjs/common';
import { Db, ObjectId } from 'mongodb';

@Injectable()
export class EtsyInventoryService {
    private readonly logger = new Logger(EtsyInventoryService.name);

    constructor(@Inject('MONGO_DB') private readonly db: Db) {}

    private get col() { return this.db.collection('etsy_inventory'); }

    async findAll(query: { status?: string; search?: string; limit?: number; page?: number }) {
        const filter: any = {};
        if (query.search) {
            filter.$or = [
                { sku: { $regex: query.search, $options: 'i' } },
                { listing: { $regex: query.search, $options: 'i' } },
            ];
        }
        const limit = query.limit ?? 50;
        const skip = ((query.page ?? 1) - 1) * limit;
        const [data, total] = await Promise.all([
            this.col.find(filter).sort({ stock: 1 }).skip(skip).limit(limit).toArray(),
            this.col.countDocuments(filter),
        ]);
        return { data: data.map(d => ({ ...d, status: Number(d.stock) === 0 ? 'inactive' : Number(d.stock) <= Number(d.reorderPoint) ? 'pending' : 'active' })), total };
    }

    async findOne(id: string) {
        return this.col.findOne({ _id: new ObjectId(id as any) });
    }

    async create(dto: any) {
        const doc = { ...dto, createdAt: new Date().toISOString() };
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
        const totalSkus = all.length;
        const outOfStock = all.filter(d => Number(d.stock) === 0).length;
        const lowStock = all.filter(d => Number(d.stock) > 0 && Number(d.stock) <= Number(d.reorderPoint)).length;
        return { totalSkus, outOfStock, lowStock };
    }
}
