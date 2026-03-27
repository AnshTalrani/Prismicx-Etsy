import { Injectable, Logger, Inject } from '@nestjs/common';
import { Db, ObjectId } from 'mongodb';

export interface NcListOptions {
    page?: number;
    pageSize?: number;
    filter?: Record<string, unknown>;
    sort?: string;
}

export interface NcListResult<T = unknown> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
}

/**
 * MongoDB Service Adapter
 * ---------------------------------
 * Repurposed generic database client to bridge HR, Church, Coaches,
 * and Freelancer modules to the MongoDB backend without rewriting them entirely.
 */
@Injectable()
export class NocoBaseService {
    private readonly logger = new Logger(NocoBaseService.name);

    get isConnected(): boolean {
        return !!this.db;
    }

    constructor(@Inject('MONGO_DB') private readonly db: Db) {
        this.logger.log('Database adapter routing collection queries to MongoDB');
    }

    private convertFilter(optsFilter: Record<string, unknown> | undefined): any {
        if (!optsFilter) return {};
        const query: any = {};
        for (const [key, val] of Object.entries(optsFilter)) {
            if (val && typeof val === 'object' && '$eq' in val) {
                query[key] = (val as any).$eq;
            } else {
                query[key] = val;
            }
        }
        return query;
    }

    async list<T = unknown>(collectionName: string, opts: NcListOptions = {}): Promise<NcListResult<T> | null> {
        try {
            const page = opts.page || 1;
            const pageSize = opts.pageSize || 100;
            const skip = (page - 1) * pageSize;

            const filter = this.convertFilter(opts.filter);
            
            const sortField = opts.sort?.startsWith('-') ? opts.sort.substring(1) : (opts.sort || '_id');
            const sortDir = opts.sort?.startsWith('-') ? -1 : 1;
            
            // Map 'id' sorts to '_id' for mongo
            const finalSortField = sortField === 'id' ? '_id' : sortField;
            const sortObj: any = { [finalSortField]: sortDir };

            const collection = this.db.collection(collectionName);
            
            const [data, total] = await Promise.all([
                collection.find(filter).sort(sortObj).skip(skip).limit(pageSize).toArray(),
                collection.countDocuments(filter),
            ]);

            // Map _id to id so legacy parsers are happy
            const mappedData = data.map(d => ({ ...d, id: d._id.toString() })) as unknown as T[];
            
            return { data: mappedData, total, page, pageSize };
        } catch (error) {
            this.logger.error(`List failed on ${collectionName}: ${(error as Error).message}`);
            return null;
        }
    }

    async get<T = unknown>(collectionName: string, id: string | number): Promise<T | null> {
        try {
            const collection = this.db.collection(collectionName);
            const data = await collection.findOne({ _id: new ObjectId(id as any) });
            if (!data) return null;
            return { ...data, id: data._id.toString() } as unknown as T;
        } catch {
            return null; // fallback gracefully
        }
    }

    async create<T = unknown>(collectionName: string, data: Record<string, unknown>): Promise<T | null> {
        try {
            const doc = {
                ...data,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            const collection = this.db.collection(collectionName);
            const result = await collection.insertOne(doc);
            return { ...doc, _id: result.insertedId, id: result.insertedId.toString() } as unknown as T;
        } catch (e) {
            this.logger.error(`Create failed on ${collectionName}: ${(e as Error).message}`);
            return null;
        }
    }

    async update<T = unknown>(collectionName: string, id: string | number, data: Record<string, unknown>): Promise<T | null> {
        try {
            const collection = this.db.collection(collectionName);
            const doc = {
                ...data,
                updatedAt: new Date().toISOString(),
            };
            const result = await collection.findOneAndUpdate(
                { _id: new ObjectId(id as any) },
                { $set: doc },
                { returnDocument: 'after' }
            );
            if (!result) return null;
            return { ...result, id: result._id.toString() } as unknown as T;
        } catch {
            return null;
        }
    }

    async destroy(collectionName: string, id: string | number): Promise<boolean> {
        try {
            const collection = this.db.collection(collectionName);
            const result = await collection.deleteOne({ _id: new ObjectId(id as any) });
            return result.deletedCount === 1;
        } catch {
            return false;
        }
    }
}
