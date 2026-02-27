/**
 * MongoDB Executor
 * 
 * Executes MongoDB queries and returns results for workflow processing.
 * Supports AI-powered query generation: type a natural language prompt
 * and the node will call the AI provider to build the MongoDB query.
 */

import { Injectable, Logger } from '@nestjs/common';
import { MongoClient, Db, Collection, Document, FindOptions } from 'mongodb';
import { BaseExecutor } from '../base-executor';
import { CompiledNode, NodeExecutionContext, NodeResult, NodeType } from '../../types';
import { AIProviderService } from '../../ai-provider';
import { DataSourcesService } from '../../../data-sources';

export interface MongoDBConfig {
    // Saved data source ID (preferred — resolves connection string automatically)
    dataSourceId?: string;

    // Connection string (can be from secrets)
    connectionString?: string;

    // Database name
    database: string;

    // Collection name
    collection: string;

    // Operation to perform
    operation: 'find' | 'findOne' | 'aggregate' | 'count';

    // Query filter (for find/findOne/count)
    query?: Record<string, unknown>;

    // Aggregation pipeline (for aggregate)
    pipeline?: Record<string, unknown>[];

    // Field projection
    projection?: Record<string, number>;

    // Sort order
    sort?: Record<string, 1 | -1>;

    // Limit results
    limit?: number;

    // Skip results (pagination)
    skip?: number;

    // Natural language prompt — AI will generate the query from this text
    aiQueryPrompt?: string;

    // (Legacy) Reference output from a previous AI Router node
    useQueryFrom?: string;
}

export interface MongoDBOutput {
    success: boolean;
    operation: string;
    collection: string;
    resultCount: number;
    result: unknown;
    executedQuery: Record<string, unknown>;
}

@Injectable()
export class MongoDBExecutor extends BaseExecutor {
    private readonly logger = new Logger(MongoDBExecutor.name);
    readonly nodeType = NodeType.MONGODB;
    readonly displayName = 'MongoDB Query';
    readonly description = 'Execute MongoDB queries and retrieve data';

    // Connection pool for reuse
    private connections: Map<string, MongoClient> = new Map();

    constructor(
        private readonly aiProvider: AIProviderService,
        private readonly dataSourcesService: DataSourcesService,
    ) {
        super();
    }

    async execute(
        node: CompiledNode,
        context: NodeExecutionContext,
    ): Promise<NodeResult> {
        const config = node.config as unknown as MongoDBConfig;

        context.services.log('info', `MongoDB executing ${config.operation} on ${config.collection}`, {
            nodeId: node.id,
        });

        try {
            // Get connection string from secrets or config
            const connectionString = await this.getConnectionString(config, context);

            if (!connectionString) {
                return this.failed(
                    'NO_CONNECTION_STRING',
                    'MongoDB connection string is required. Set it in secrets or config.',
                    false,
                );
            }

            // Build the final query (possibly from AI-generated natural language)
            const finalConfig = await this.buildFinalConfig(config, context);

            // Execute the query
            const result = await this.executeQuery(connectionString, finalConfig);

            context.services.log('info', `MongoDB query completed: ${result.resultCount} documents`, {
                nodeId: node.id,
                operation: result.operation,
            });

            return this.completed({ ...result });
        } catch (error) {
            const err = error as Error;
            this.logger.error(`MongoDB error: ${err.message}`, err.stack);

            return this.failed(
                'MONGODB_ERROR',
                err.message,
                true,
                { originalError: err.message },
            );
        }
    }

    private async getConnectionString(
        config: MongoDBConfig,
        context: NodeExecutionContext,
    ): Promise<string | undefined> {
        // Priority 0: Resolve from saved data source
        if (config.dataSourceId && this.dataSourcesService) {
            try {
                const connStr = this.dataSourcesService.getConnectionString(config.dataSourceId);
                this.logger.log(`Resolved connection from data source ${config.dataSourceId}`);
                return connStr;
            } catch (error) {
                this.logger.warn(`Data source ${config.dataSourceId} not found, falling through`);
            }
        }

        // Try to get from secrets first
        const secretConn = await context.services.getSecret('MONGODB_URI');
        if (secretConn) return secretConn;

        // Then from config
        if (config.connectionString) return config.connectionString;

        // Finally from environment
        return process.env.MONGODB_DEFAULT_URI;
    }

    private async buildFinalConfig(
        config: MongoDBConfig,
        context: NodeExecutionContext,
    ): Promise<MongoDBConfig> {
        // Use default database: data source default > env > 'test'
        let database = config.database;
        if (!database && config.dataSourceId && this.dataSourcesService) {
            try {
                database = this.dataSourcesService.getDefaultDatabase(config.dataSourceId);
            } catch { /* ignore */ }
        }
        database = database || process.env.MONGODB_DEFAULT_DATABASE || 'test';

        // ── Priority 1: AI-generated query from natural language prompt ──
        if (config.aiQueryPrompt) {
            this.logger.log(`Generating MongoDB query from AI prompt: "${config.aiQueryPrompt}"`);

            if (!this.aiProvider.isAvailable()) {
                this.logger.warn('AI provider is not available — falling back to manual query config');
            } else {
                try {
                    const aiResult = await this.aiProvider.generateMongoQuery(
                        config.aiQueryPrompt,
                        {
                            availableCollections: config.collection ? [config.collection] : undefined,
                        },
                    );

                    const aiQuery = aiResult.data;
                    this.logger.log(`AI generated query: ${JSON.stringify(aiQuery.query)} (confidence: ${aiQuery.confidence})`);

                    return {
                        ...config,
                        database,
                        collection: aiQuery.collection || config.collection,
                        operation: (aiQuery.operation as MongoDBConfig['operation']) || config.operation,
                        query: aiQuery.query || config.query,
                        projection: aiQuery.projection || config.projection,
                        sort: aiQuery.sort || config.sort,
                        limit: aiQuery.limit || config.limit,
                    };
                } catch (error) {
                    this.logger.error(`AI query generation failed: ${(error as Error).message} — falling back to manual query config`);
                }
            }
        }

        // ── Priority 2: Reference a previous AI Router node output ──
        if (config.useQueryFrom) {
            // Strip {{ }} template syntax if present (frontend sends template strings)
            const rawPath = config.useQueryFrom
                .replace(/^\{\{/, '')
                .replace(/\}\}$/, '')
                .trim();

            this.logger.debug(`Looking up AI query from path: "${rawPath}" in previousOutputs keys: [${Object.keys(context.previousOutputs).join(', ')}]`);

            const previousOutput = this.getNestedValue(
                context.previousOutputs,
                rawPath,
            ) as Record<string, unknown> | undefined;

            if (previousOutput) {
                const aiQuery = previousOutput as {
                    collection?: string;
                    operation?: string;
                    query?: Record<string, unknown>;
                    projection?: Record<string, number>;
                    sort?: Record<string, 1 | -1>;
                    limit?: number;
                };

                this.logger.log(`Using AI Router query: ${JSON.stringify(aiQuery.query)}`);

                return {
                    ...config,
                    database,
                    collection: aiQuery.collection || config.collection,
                    operation: (aiQuery.operation as MongoDBConfig['operation']) || config.operation,
                    query: aiQuery.query || config.query,
                    projection: aiQuery.projection || config.projection,
                    sort: aiQuery.sort || config.sort,
                    limit: aiQuery.limit || config.limit,
                };
            } else {
                this.logger.warn(`useQueryFrom path "${rawPath}" resolved to undefined — falling back to manual query config`);
            }
        }

        // ── Priority 3: Manual query config ──
        if (config.query) {
            config.query = this.interpolateObject(config.query, context.previousOutputs);
        }

        return { ...config, database };
    }

    private async executeQuery(
        connectionString: string,
        config: MongoDBConfig,
    ): Promise<MongoDBOutput> {
        const client = await this.getConnection(connectionString);
        const db = client.db(config.database);
        const collection = db.collection(config.collection);

        const options: FindOptions = {};
        if (config.projection) options.projection = config.projection;
        if (config.sort) options.sort = config.sort;
        if (config.limit) options.limit = config.limit;
        if (config.skip) options.skip = config.skip;

        let result: unknown;
        let resultCount: number;

        switch (config.operation) {
            case 'find': {
                const cursor = collection.find(config.query || {}, options);
                const documents = await cursor.toArray();
                result = documents;
                resultCount = documents.length;
                break;
            }

            case 'findOne': {
                const doc = await collection.findOne(config.query || {}, options);
                result = doc;
                resultCount = doc ? 1 : 0;
                break;
            }

            case 'aggregate': {
                if (!config.pipeline) {
                    throw new Error('Aggregation pipeline is required for aggregate operation');
                }
                const aggCursor = collection.aggregate(config.pipeline);
                const aggResult = await aggCursor.toArray();
                result = aggResult;
                resultCount = aggResult.length;
                break;
            }

            case 'count': {
                resultCount = await collection.countDocuments(config.query || {});
                result = { count: resultCount };
                break;
            }

            default:
                throw new Error(`Unsupported MongoDB operation: ${config.operation}`);
        }

        return {
            success: true,
            operation: config.operation,
            collection: config.collection,
            resultCount,
            result,
            executedQuery: config.query || {},
        };
    }

    private async getConnection(connectionString: string): Promise<MongoClient> {
        // Check if we have an existing connection
        if (this.connections.has(connectionString)) {
            return this.connections.get(connectionString)!;
        }

        // Create a new connection
        const client = new MongoClient(connectionString);
        await client.connect();

        this.connections.set(connectionString, client);
        this.logger.log('New MongoDB connection established');

        return client;
    }

    /**
     * Cleanup connections on service shutdown
     */
    async cleanup(context: NodeExecutionContext): Promise<void> {
        for (const [uri, client] of this.connections) {
            try {
                await client.close();
                this.logger.debug(`Closed MongoDB connection: ${uri.substring(0, 20)}...`);
            } catch (error) {
                this.logger.error(`Error closing MongoDB connection: ${(error as Error).message}`);
            }
        }
        this.connections.clear();
    }

    /**
     * Get a nested value from an object using dot notation
     */
    private getNestedValue(obj: Record<string, unknown>, path: string): unknown {
        return path.split('.').reduce((current, key) => {
            if (current && typeof current === 'object' && key in current) {
                return (current as Record<string, unknown>)[key];
            }
            return undefined;
        }, obj as unknown);
    }

    /**
     * Interpolate template variables in an object
     */
    private interpolateObject(
        obj: Record<string, unknown>,
        data: Record<string, unknown>,
    ): Record<string, unknown> {
        const result: Record<string, unknown> = {};

        for (const [key, value] of Object.entries(obj)) {
            if (typeof value === 'string') {
                result[key] = this.interpolateString(value, data);
            } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                result[key] = this.interpolateObject(value as Record<string, unknown>, data);
            } else if (Array.isArray(value)) {
                result[key] = value.map(item => {
                    if (typeof item === 'object' && item !== null) {
                        return this.interpolateObject(item as Record<string, unknown>, data);
                    }
                    return item;
                });
            } else {
                result[key] = value;
            }
        }

        return result;
    }

    /**
     * Interpolate template variables in a string
     */
    private interpolateString(template: string, data: Record<string, unknown>): string {
        return template.replace(/\{\{([^}]+)\}\}/g, (_, path) => {
            const value = this.getNestedValue(data, path.trim());
            return value !== undefined ? String(value) : `{{${path}}}`;
        });
    }
}
