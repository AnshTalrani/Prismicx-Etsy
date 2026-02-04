import { Injectable } from '@nestjs/common';
import { BaseExecutor } from '../base-executor';
import { CompiledNode, NodeExecutionContext, NodeResult, NodeType, EdgeCondition } from '../../types';

/**
 * Condition Executor
 * 
 * Evaluates conditions and determines which path(s) to take.
 * This is the "if/else" of the workflow system.
 * 
 * Returns COMPLETED with nextNodeIds indicating which
 * edges to follow based on condition evaluation.
 */
@Injectable()
export class ConditionExecutor extends BaseExecutor {
    readonly nodeType = NodeType.CONDITION;
    readonly displayName = 'Condition';
    readonly description = 'Evaluates conditions and routes execution';

    async execute(
        node: CompiledNode,
        context: NodeExecutionContext,
    ): Promise<NodeResult> {
        const { config } = node;
        const conditions = config.conditions as ConditionConfig[] || [];
        const defaultPath = config.defaultPath as string | undefined;

        context.services.log('info', `Evaluating conditions`, {
            nodeId: node.id,
            conditionCount: conditions.length,
        });

        try {
            // Evaluate each condition in order
            const matchedPaths: string[] = [];
            const evaluationResults: ConditionEvaluationResult[] = [];

            for (const condition of conditions) {
                const result = this.evaluateCondition(condition, context);
                evaluationResults.push({
                    condition: condition.expression,
                    result: result.matched,
                    reason: result.reason,
                });

                if (result.matched) {
                    matchedPaths.push(condition.targetNodeId);

                    // If not evaluating all (short-circuit), break on first match
                    if (!config.evaluateAll) {
                        break;
                    }
                }
            }

            // If no conditions matched, use default path
            if (matchedPaths.length === 0 && defaultPath) {
                matchedPaths.push(defaultPath);
            }

            context.services.log('info', `Condition evaluation complete`, {
                nodeId: node.id,
                matchedPaths,
                evaluationResults,
            });

            return this.completed({
                matchedPaths,
                evaluationResults,
                nextNodeIds: matchedPaths.length > 0 ? matchedPaths : undefined,
            });
        } catch (error) {
            const err = error as Error;
            context.services.log('error', `Condition evaluation failed: ${err.message}`, {
                nodeId: node.id,
            });

            return this.failed(
                'CONDITION_EVALUATION_ERROR',
                err.message,
                false, // Condition errors are usually not retryable
                { conditions },
            );
        }
    }

    /**
     * Evaluate a single condition
     */
    private evaluateCondition(
        condition: ConditionConfig,
        context: NodeExecutionContext,
    ): { matched: boolean; reason: string } {
        const { type, expression, field, operator, value } = condition;

        switch (type) {
            case 'expression':
                return this.evaluateExpression(expression || '', context);

            case 'field_comparison':
                return this.evaluateFieldComparison(field || '', operator || '==', value, context);

            case 'exists':
                return this.evaluateExists(field || '', context);

            case 'ai_confidence':
                return this.evaluateAiConfidence(condition, context);

            default:
                return { matched: false, reason: `Unknown condition type: ${type}` };
        }
    }

    private evaluateExpression(
        expression: string,
        context: NodeExecutionContext,
    ): { matched: boolean; reason: string } {
        try {
            // Create a safe evaluation context with workflow variables
            const evalContext = {
                data: context.previousOutputs,
                vars: context.variables,
                token: context.token.data,
            };

            // Simple expression evaluation (in production, use a proper expression engine)
            // This is a basic implementation - consider using libraries like 'expr-eval'
            const result = this.safeEval(expression, evalContext);

            return {
                matched: Boolean(result),
                reason: result ? 'Expression evaluated to truthy' : 'Expression evaluated to falsy',
            };
        } catch (error) {
            return {
                matched: false,
                reason: `Expression evaluation error: ${(error as Error).message}`,
            };
        }
    }

    private evaluateFieldComparison(
        field: string,
        operator: string,
        value: unknown,
        context: NodeExecutionContext,
    ): { matched: boolean; reason: string } {
        const fieldValue = this.getNestedValue(context.previousOutputs, field);

        let matched = false;
        switch (operator) {
            case '==':
            case '===':
                matched = fieldValue === value;
                break;
            case '!=':
            case '!==':
                matched = fieldValue !== value;
                break;
            case '>':
                matched = (fieldValue as number) > (value as number);
                break;
            case '>=':
                matched = (fieldValue as number) >= (value as number);
                break;
            case '<':
                matched = (fieldValue as number) < (value as number);
                break;
            case '<=':
                matched = (fieldValue as number) <= (value as number);
                break;
            case 'contains':
                matched = String(fieldValue).includes(String(value));
                break;
            case 'startsWith':
                matched = String(fieldValue).startsWith(String(value));
                break;
            case 'endsWith':
                matched = String(fieldValue).endsWith(String(value));
                break;
            default:
                return { matched: false, reason: `Unknown operator: ${operator}` };
        }

        return {
            matched,
            reason: `${field} ${operator} ${value}: ${matched}`,
        };
    }

    private evaluateExists(
        field: string,
        context: NodeExecutionContext,
    ): { matched: boolean; reason: string } {
        const value = this.getNestedValue(context.previousOutputs, field);
        const exists = value !== undefined && value !== null;

        return {
            matched: exists,
            reason: exists ? `Field '${field}' exists` : `Field '${field}' does not exist`,
        };
    }

    private evaluateAiConfidence(
        condition: ConditionConfig,
        context: NodeExecutionContext,
    ): { matched: boolean; reason: string } {
        const confidenceField = condition.field || 'confidence';
        const threshold = condition.threshold || 0.8;
        const operator = condition.operator || '>=';

        const confidence = this.getNestedValue(context.previousOutputs, confidenceField) as number;

        if (typeof confidence !== 'number') {
            return {
                matched: false,
                reason: `AI confidence field '${confidenceField}' is not a number`,
            };
        }

        let matched = false;
        switch (operator) {
            case '>=':
                matched = confidence >= threshold;
                break;
            case '>':
                matched = confidence > threshold;
                break;
            case '<=':
                matched = confidence <= threshold;
                break;
            case '<':
                matched = confidence < threshold;
                break;
            default:
                matched = confidence >= threshold;
        }

        return {
            matched,
            reason: `AI confidence ${confidence} ${operator} ${threshold}: ${matched}`,
        };
    }

    private getNestedValue(obj: Record<string, unknown>, path: string): unknown {
        return path.split('.').reduce((current: unknown, key) => {
            if (current && typeof current === 'object') {
                return (current as Record<string, unknown>)[key];
            }
            return undefined;
        }, obj);
    }

    /**
     * Safe expression evaluation
     * In production, use a proper expression evaluation library
     */
    private safeEval(expression: string, context: Record<string, unknown>): unknown {
        // Very basic and limited evaluation for safety
        // Replace with a proper expression engine in production
        const { data, vars, token } = context;

        // Only allow simple property access and comparisons
        // This is intentionally limited for security
        try {
            // Check for simple comparisons like "data.field > 100"
            const comparisonMatch = expression.match(
                /^(data|vars|token)\.(\w+(?:\.\w+)*)\s*(===?|!==?|>=?|<=?)\s*(.+)$/
            );

            if (comparisonMatch) {
                const [, source, path, op, valueStr] = comparisonMatch;
                const sourceObj = source === 'data' ? data : source === 'vars' ? vars : token;
                const fieldValue = this.getNestedValue(sourceObj as Record<string, unknown>, path);
                const compareValue = JSON.parse(valueStr);

                switch (op) {
                    case '==':
                    case '===':
                        return fieldValue === compareValue;
                    case '!=':
                    case '!==':
                        return fieldValue !== compareValue;
                    case '>':
                        return (fieldValue as number) > compareValue;
                    case '>=':
                        return (fieldValue as number) >= compareValue;
                    case '<':
                        return (fieldValue as number) < compareValue;
                    case '<=':
                        return (fieldValue as number) <= compareValue;
                }
            }

            return false;
        } catch {
            return false;
        }
    }
}

interface ConditionConfig {
    type: 'expression' | 'field_comparison' | 'exists' | 'ai_confidence';
    expression?: string;
    field?: string;
    operator?: string;
    value?: unknown;
    threshold?: number;
    targetNodeId: string;
}

interface ConditionEvaluationResult {
    condition: string | undefined;
    result: boolean;
    reason: string;
}
