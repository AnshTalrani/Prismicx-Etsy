/**
 * Gemini AI Provider
 * 
 * Implementation of AIProvider using Google's Generative AI SDK.
 */

import { GoogleGenerativeAI, GenerativeModel, Content } from '@google/generative-ai';
import {
    AIProvider,
    AIProviderConfig,
    AIMessage,
    AIResponse,
    AIStructuredResponse,
    DEFAULT_MODELS,
} from './ai-provider.interface';
import { Logger } from '@nestjs/common';

export class GeminiProvider implements AIProvider {
    readonly name = 'gemini' as const;
    private readonly logger = new Logger(GeminiProvider.name);
    private readonly client: GoogleGenerativeAI;
    private readonly defaultModel: string;
    private readonly defaultTemperature: number;
    private readonly defaultMaxTokens: number;

    constructor(config: AIProviderConfig) {
        if (!config.apiKey) {
            throw new Error('Gemini API key is required');
        }
        this.client = new GoogleGenerativeAI(config.apiKey);
        this.defaultModel = config.model || DEFAULT_MODELS.gemini;
        this.defaultTemperature = config.temperature ?? 0.7;
        this.defaultMaxTokens = config.maxTokens ?? 4096;
    }

    async chat(
        messages: AIMessage[],
        options?: Partial<AIProviderConfig>,
    ): Promise<AIResponse> {
        const modelName = options?.model || this.defaultModel;
        const model = this.client.getGenerativeModel({
            model: modelName,
            generationConfig: {
                temperature: options?.temperature ?? this.defaultTemperature,
                maxOutputTokens: options?.maxTokens ?? this.defaultMaxTokens,
            },
        });

        // Convert messages to Gemini format
        const contents = this.convertToGeminiFormat(messages);

        try {
            const result = await model.generateContent({
                contents,
            });

            const response = result.response;
            const text = response.text();
            const usage = response.usageMetadata;

            return {
                content: text,
                usage: usage
                    ? {
                        promptTokens: usage.promptTokenCount || 0,
                        completionTokens: usage.candidatesTokenCount || 0,
                        totalTokens: usage.totalTokenCount || 0,
                    }
                    : undefined,
            };
        } catch (error) {
            this.logger.error('Gemini chat error:', error);
            throw new Error(`Gemini API error: ${(error as Error).message}`);
        }
    }

    async generateStructured<T>(
        prompt: string,
        schema: object,
        options?: Partial<AIProviderConfig>,
    ): Promise<AIStructuredResponse<T>> {
        const modelName = options?.model || this.defaultModel;
        const model = this.client.getGenerativeModel({
            model: modelName,
            generationConfig: {
                temperature: options?.temperature ?? 0.3, // Lower temperature for structured output
                maxOutputTokens: options?.maxTokens ?? this.defaultMaxTokens,
                responseMimeType: 'application/json',
            },
        });

        // Create a prompt that includes the schema
        const structuredPrompt = `${prompt}

You must respond with a valid JSON object that matches this schema:
${JSON.stringify(schema, null, 2)}

Respond ONLY with valid JSON, no additional text.`;

        try {
            const result = await model.generateContent(structuredPrompt);
            const response = result.response;
            const text = response.text();

            // Parse the JSON response
            let parsed: T;
            try {
                // Clean the response - remove markdown code blocks if present
                let cleanText = text.trim();
                if (cleanText.startsWith('```json')) {
                    cleanText = cleanText.slice(7);
                }
                if (cleanText.startsWith('```')) {
                    cleanText = cleanText.slice(3);
                }
                if (cleanText.endsWith('```')) {
                    cleanText = cleanText.slice(0, -3);
                }
                parsed = JSON.parse(cleanText.trim()) as T;
            } catch (parseError) {
                this.logger.error('Failed to parse Gemini response as JSON:', text);
                throw new Error(`Invalid JSON response from Gemini: ${(parseError as Error).message}`);
            }

            // Extract confidence if present in the response
            const confidence = typeof (parsed as Record<string, unknown>).confidence === 'number'
                ? (parsed as Record<string, unknown>).confidence as number
                : undefined;

            return {
                data: parsed,
                raw: text,
                confidence,
            };
        } catch (error) {
            if (error instanceof Error && error.message.includes('Invalid JSON')) {
                throw error;
            }
            this.logger.error('Gemini structured generation error:', error);
            throw new Error(`Gemini API error: ${(error as Error).message}`);
        }
    }

    /**
     * Convert AIMessage array to Gemini Content format
     */
    private convertToGeminiFormat(messages: AIMessage[]): Content[] {
        const contents: Content[] = [];
        let systemPrompt = '';

        for (const message of messages) {
            if (message.role === 'system') {
                // Gemini doesn't have a system role, prepend to first user message
                systemPrompt += message.content + '\n\n';
            } else {
                const role = message.role === 'assistant' ? 'model' : 'user';
                let content = message.content;

                // If there's a system prompt and this is the first user message
                if (systemPrompt && role === 'user' && contents.length === 0) {
                    content = systemPrompt + content;
                    systemPrompt = '';
                }

                contents.push({
                    role,
                    parts: [{ text: content }],
                });
            }
        }

        // If system prompt wasn't used and there are no messages, add it as user message
        if (systemPrompt && contents.length === 0) {
            contents.push({
                role: 'user',
                parts: [{ text: systemPrompt.trim() }],
            });
        }

        return contents;
    }
}
