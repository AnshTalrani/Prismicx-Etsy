import { Injectable, Logger } from '@nestjs/common';
import { BaseExecutor } from '../base-executor';
import { CompiledNode, NodeExecutionContext, NodeResult, NodeType, EventResumeCondition } from '../../types';

/**
 * Join Executor
 * 
 * Waits for multiple parallel branches to complete before continuing.
 * Acts as a synchronization point for parallel execution paths.
 * 
 * Config:
 * - expectedBranches: number - How many branches to wait for
 * - mergeStrategy: 'all' | 'first' | 'any' - How to merge branch outputs
 *   - 'all': Wait for all branches and merge all outputs
 *   - 'first': Continue when first branch completes
 *   - 'any': Wait for any N branches (configurable)
 * - requiredCount: number - For 'any' strategy, how many branches needed
 */
@Injectable()
export class JoinExecutor extends BaseExecutor {
    private readonly logger = new Logger(JoinExecutor.name);
    readonly nodeType = NodeType.JOIN;
    readonly displayName = 'Join';
    readonly description = 'Waits for parallel branches to complete';

    async execute(
        node: CompiledNode,
        context: NodeExecutionContext,
    ): Promise<NodeResult> {
        const { config } = node;
        const expectedBranches = (config.expectedBranches as number) || 2;
        const mergeStrategy = (config.mergeStrategy as string) || 'all';

        // Check how many branches have completed
        // The orchestrator tracks branch completions in the token data
        const completedBranches = (context.token.data._completedBranches as string[]) || [];
        const branchOutputs = (context.token.data._branchOutputs as Record<string, unknown>) || {};

        this.logger.log(
            `Join node ${node.id}: ${completedBranches.length}/${expectedBranches} branches completed`,
        );

        // Determine if we should continue based on strategy
        const shouldContinue = this.checkContinueCondition(
            mergeStrategy,
            completedBranches.length,
            expectedBranches,
            config.requiredCount as number,
        );

        if (!shouldContinue) {
            // Still waiting for more branches
            context.services.log('info', `Waiting for branches: ${completedBranches.length}/${expectedBranches}`, {
                nodeId: node.id,
                completedBranches,
            });

            const resumeCondition: EventResumeCondition = {
                type: 'event',
                eventType: 'branch_complete',
                eventFilter: { joinNodeId: node.id },
            };

            return {
                status: 'WAIT',
                resumeCondition,
                partialOutput: {
                    waitingFor: expectedBranches - completedBranches.length,
                    completedBranches,
                },
            };
        }

        // All required branches completed - merge and continue
        context.services.log('info', `All branches completed, merging outputs`, {
            nodeId: node.id,
            strategy: mergeStrategy,
        });

        const mergedOutput = this.mergeOutputs(branchOutputs, mergeStrategy);

        return this.completed({
            joinedAt: new Date().toISOString(),
            branchCount: completedBranches.length,
            mergeStrategy,
            mergedOutput,
            // Signal that this was a join completion
            _parallelJoin: true,
        });
    }

    private checkContinueCondition(
        strategy: string,
        completed: number,
        expected: number,
        requiredCount?: number,
    ): boolean {
        switch (strategy) {
            case 'first':
                return completed >= 1;
            case 'any':
                return completed >= (requiredCount || 1);
            case 'all':
            default:
                return completed >= expected;
        }
    }

    private mergeOutputs(
        branchOutputs: Record<string, unknown>,
        strategy: string,
    ): Record<string, unknown> {
        const outputs = Object.values(branchOutputs);

        switch (strategy) {
            case 'first':
                return outputs[0] as Record<string, unknown> || {};
            case 'all':
            default:
                // Merge all outputs into a single object, keyed by branch
                return {
                    branches: branchOutputs,
                    merged: outputs.reduce<Record<string, unknown>>((acc, output) => {
                        if (typeof output === 'object' && output !== null) {
                            return { ...acc, ...(output as Record<string, unknown>) };
                        }
                        return acc;
                    }, {} as Record<string, unknown>),
                };
        }
    }

    validate(node: CompiledNode) {
        const config = node.config;
        if (config.expectedBranches && typeof config.expectedBranches !== 'number') {
            return {
                valid: false,
                errors: [{
                    field: 'expectedBranches',
                    message: 'expectedBranches must be a number',
                    code: 'INVALID_TYPE',
                }],
            };
        }
        return { valid: true };
    }
}
