/**
 * AI Provider Service
 * 
 * NestJS injectable service that provides AI capabilities
 * with support for multiple providers (Gemini, OpenAI, Anthropic).
 */

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import {
    AIProvider,
    AIProviderConfig,
    AIProviderType,
    AIMessage,
    AIResponse,
    AIStructuredResponse,
    MongoQuerySchema,
    DEFAULT_MODELS,
} from './ai-provider.interface';
import { GeminiProvider } from './gemini.provider';

@Injectable()
export class AIProviderService implements OnModuleInit {
    private readonly logger = new Logger(AIProviderService.name);
    private provider: AIProvider | null = null;
    private readonly providerType: AIProviderType;

    constructor() {
        // Determine provider from environment
        this.providerType = (process.env.AI_PROVIDER as AIProviderType) || 'gemini';
    }

    onModuleInit() {
        this.initializeProvider();
    }

    private initializeProvider(): void {
        const apiKey = this.getApiKeyForProvider(this.providerType);

        if (!apiKey) {
            this.logger.warn(
                `No API key found for ${this.providerType}. AI features will be disabled. ` +
                `Set ${this.getEnvKeyName(this.providerType)} in your .env file.`,
            );
            return;
        }

        try {
            this.provider = this.createProvider(this.providerType, apiKey);
            this.logger.log(`AI Provider initialized: ${this.providerType} (${DEFAULT_MODELS[this.providerType]})`);
        } catch (error) {
            this.logger.error(`Failed to initialize AI provider: ${(error as Error).message}`);
        }
    }

    private getApiKeyForProvider(provider: AIProviderType): string | undefined {
        switch (provider) {
            case 'gemini':
                return process.env.GEMINI_API_KEY;
            case 'openai':
                return process.env.OPENAI_API_KEY;
            case 'anthropic':
                return process.env.ANTHROPIC_API_KEY;
            default:
                return undefined;
        }
    }

    private getEnvKeyName(provider: AIProviderType): string {
        switch (provider) {
            case 'gemini':
                return 'GEMINI_API_KEY';
            case 'openai':
                return 'OPENAI_API_KEY';
            case 'anthropic':
                return 'ANTHROPIC_API_KEY';
            default:
                return 'AI_API_KEY';
        }
    }

    private createProvider(type: AIProviderType, apiKey: string): AIProvider {
        const config: AIProviderConfig = {
            provider: type,
            apiKey,
        };

        switch (type) {
            case 'gemini':
                return new GeminiProvider(config);
            case 'openai':
                // TODO: Implement OpenAI provider
                throw new Error('OpenAI provider not yet implemented');
            case 'anthropic':
                // TODO: Implement Anthropic provider
                throw new Error('Anthropic provider not yet implemented');
            default:
                throw new Error(`Unknown AI provider: ${type}`);
        }
    }

    /**
     * Check if AI provider is available
     */
    isAvailable(): boolean {
        return this.provider !== null;
    }

    /**
     * Get the current provider type
     */
    getProviderType(): AIProviderType {
        return this.providerType;
    }

    /**
     * Send a chat completion request
     */
    async chat(
        messages: AIMessage[],
        options?: Partial<AIProviderConfig>,
    ): Promise<AIResponse> {
        if (!this.provider) {
            throw new Error('AI provider not initialized. Please set the appropriate API key.');
        }
        return this.provider.chat(messages, options);
    }

    /**
     * Generate structured output
     */
    async generateStructured<T>(
        prompt: string,
        schema: object,
        options?: Partial<AIProviderConfig>,
    ): Promise<AIStructuredResponse<T>> {
        if (!this.provider) {
            throw new Error('AI provider not initialized. Please set the appropriate API key.');
        }
        return this.provider.generateStructured<T>(prompt, schema, options);
    }

    /**
     * Generate a MongoDB query from natural language
     */
    async generateMongoQuery(
        naturalLanguageQuery: string,
        context?: {
            availableCollections?: string[];
            sampleDocuments?: Record<string, unknown>[];
        },
    ): Promise<AIStructuredResponse<MongoQuerySchema>> {
        const schema = {
            type: 'object',
            properties: {
                intent: {
                    type: 'string',
                    description: 'What the user wants to achieve',
                },
                confidence: {
                    type: 'number',
                    description: 'Confidence score between 0 and 1',
                },
                collection: {
                    type: 'string',
                    description: 'The MongoDB collection to query',
                },
                operation: {
                    type: 'string',
                    enum: ['find', 'aggregate', 'findOne'],
                    description: 'The MongoDB operation to perform',
                },
                query: {
                    type: 'object',
                    description: 'The MongoDB query filter or aggregation pipeline',
                },
                projection: {
                    type: 'object',
                    description: 'Fields to include/exclude (optional)',
                },
                sort: {
                    type: 'object',
                    description: 'Sort order (optional)',
                },
                limit: {
                    type: 'number',
                    description: 'Maximum number of documents to return (optional)',
                },
                description: {
                    type: 'string',
                    description: 'Human-readable description of the query',
                },
            },
            required: ['intent', 'confidence', 'collection', 'operation', 'query', 'description'],
        };

        let prompt = `You are a MongoDB query expert. Convert the following natural language request into a MongoDB query.

User Request: "${naturalLanguageQuery}"`;

        if (context?.availableCollections?.length) {
            prompt += `\n\nAvailable collections: ${context.availableCollections.join(', ')}`;
        }

        if (context?.sampleDocuments?.length) {
            prompt += `\n\nSample document structure:\n${JSON.stringify(context.sampleDocuments[0], null, 2)}`;
        }

        prompt += `

Generate a MongoDB query that fulfills this request. Use standard MongoDB query operators like $gt, $lt, $eq, $in, $regex, etc.
For the collection name, infer the most appropriate collection based on the context (e.g., "users" for user-related queries).`;

        return this.generateStructured<MongoQuerySchema>(prompt, schema);
    }
}
