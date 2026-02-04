import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { OrchestratorService } from './orchestrator.service';
import { CompiledWorkflow, NodeType, TriggerSource } from './types';

/**
 * Test Controller for Orchestrator
 * 
 * Provides endpoints to test workflow execution during development.
 * Use these endpoints to verify the orchestrator is working correctly.
 */
@Controller('orchestrator')
export class OrchestratorController {
    constructor(private readonly orchestrator: OrchestratorService) { }

    /**
     * Execute a test workflow
     * POST /orchestrator/test
     */
    @Post('test')
    async executeTestWorkflow(@Body() body: { data?: Record<string, unknown> }) {
        // Create a simple test workflow
        const testWorkflow: CompiledWorkflow = {
            id: 'test-workflow-001',
            name: 'Test Workflow',
            version: 1,
            tenantId: 'test-tenant',
            compiled_nodes: [
                {
                    id: 'trigger-1',
                    type: NodeType.TRIGGER,
                    name: 'Start',
                    config: { triggerType: 'manual' },
                },
                {
                    id: 'action-1',
                    type: NodeType.ACTION,
                    name: 'Log Action',
                    config: {
                        actionType: 'log',
                        message: 'Hello from the orchestrator!'
                    },
                },
                {
                    id: 'condition-1',
                    type: NodeType.CONDITION,
                    name: 'Check Amount',
                    config: {
                        conditions: [
                            {
                                type: 'field_comparison',
                                field: 'amount',
                                operator: '>',
                                value: 100,
                                targetNodeId: 'action-high',
                            },
                        ],
                        defaultPath: 'action-low',
                    },
                },
                {
                    id: 'action-high',
                    type: NodeType.ACTION,
                    name: 'High Amount Action',
                    config: {
                        actionType: 'log',
                        message: 'High amount detected!'
                    },
                },
                {
                    id: 'action-low',
                    type: NodeType.ACTION,
                    name: 'Low Amount Action',
                    config: {
                        actionType: 'log',
                        message: 'Low amount detected'
                    },
                },
            ],
            compiled_edges: [
                { id: 'edge-1', source: 'trigger-1', target: 'action-1' },
                { id: 'edge-2', source: 'action-1', target: 'condition-1' },
                { id: 'edge-3', source: 'condition-1', target: 'action-high' },
                { id: 'edge-4', source: 'condition-1', target: 'action-low' },
            ],
            execution_plan: {
                startNodeId: 'trigger-1',
                endNodeIds: ['action-high', 'action-low'],
                nodeOrder: ['trigger-1', 'action-1', 'condition-1', 'action-high', 'action-low'],
                parallelPaths: [],
            },
            metadata: {
                createdAt: new Date(),
                updatedAt: new Date(),
                createdBy: 'test-user',
                description: 'A simple test workflow for development',
            },
        };

        const triggerSource: TriggerSource = {
            type: 'manual',
            metadata: { source: 'test-controller' },
        };

        const triggerData = body.data || { amount: 150, orderId: 'TEST-001' };

        const result = await this.orchestrator.executeWorkflow(
            testWorkflow,
            triggerSource,
            triggerData,
        );

        return {
            message: 'Workflow executed',
            workflowRunId: result.id,
            status: result.status,
            currentNodes: result.currentNodeIds,
        };
    }

    /**
     * Execute a custom workflow
     * POST /orchestrator/execute
     */
    @Post('execute')
    async executeWorkflow(
        @Body() body: {
            workflow: CompiledWorkflow;
            triggerData?: Record<string, unknown>;
        },
    ) {
        const triggerSource: TriggerSource = {
            type: 'manual',
            metadata: { source: 'api' },
        };

        const result = await this.orchestrator.executeWorkflow(
            body.workflow,
            triggerSource,
            body.triggerData || {},
        );

        return {
            workflowRunId: result.id,
            status: result.status,
            currentNodes: result.currentNodeIds,
            context: result.context,
        };
    }

    /**
     * Get workflow run status
     * GET /orchestrator/run/:id
     */
    @Get('run/:id')
    async getWorkflowRun(@Param('id') id: string) {
        const run = await this.orchestrator.getWorkflowRun(id);

        if (!run) {
            return { error: 'Workflow run not found', id };
        }

        return {
            id: run.id,
            workflowId: run.workflowId,
            status: run.status,
            currentNodes: run.currentNodeIds,
            context: run.context,
            startedAt: run.startedAt,
            completedAt: run.completedAt,
            error: run.error,
        };
    }

    /**
     * Get execution history for a workflow run
     * GET /orchestrator/run/:id/history
     */
    @Get('run/:id/history')
    async getExecutionHistory(@Param('id') id: string) {
        const history = await this.orchestrator.getExecutionHistory(id);

        return {
            workflowRunId: id,
            nodeRuns: history.map(run => ({
                nodeId: run.nodeId,
                status: run.status,
                input: run.input,
                output: run.output,
                error: run.error,
                startedAt: run.startedAt,
                completedAt: run.completedAt,
                durationMs: run.durationMs,
            })),
        };
    }

    /**
     * Test WAIT workflow (for testing pause/resume)
     * POST /orchestrator/test-wait
     */
    @Post('test-wait')
    async executeWaitWorkflow(@Body() body: { data?: Record<string, unknown> }) {
        const waitWorkflow: CompiledWorkflow = {
            id: 'wait-test-workflow',
            name: 'Wait Test Workflow',
            version: 1,
            tenantId: 'test-tenant',
            compiled_nodes: [
                {
                    id: 'trigger-1',
                    type: NodeType.TRIGGER,
                    name: 'Start',
                    config: { triggerType: 'manual' },
                },
                {
                    id: 'action-1',
                    type: NodeType.ACTION,
                    name: 'Before Wait',
                    config: { actionType: 'log', message: 'Before wait...' },
                },
                {
                    id: 'wait-1',
                    type: NodeType.WAIT,
                    name: 'Wait for Event',
                    config: {
                        waitType: 'duration',
                        duration: 5,
                        unit: 'seconds',
                    },
                },
                {
                    id: 'action-2',
                    type: NodeType.ACTION,
                    name: 'After Wait',
                    config: { actionType: 'log', message: 'After wait!' },
                },
            ],
            compiled_edges: [
                { id: 'edge-1', source: 'trigger-1', target: 'action-1' },
                { id: 'edge-2', source: 'action-1', target: 'wait-1' },
                { id: 'edge-3', source: 'wait-1', target: 'action-2' },
            ],
            execution_plan: {
                startNodeId: 'trigger-1',
                endNodeIds: ['action-2'],
                nodeOrder: ['trigger-1', 'action-1', 'wait-1', 'action-2'],
                parallelPaths: [],
            },
            metadata: {
                createdAt: new Date(),
                updatedAt: new Date(),
                createdBy: 'test-user',
            },
        };

        const result = await this.orchestrator.executeWorkflow(
            waitWorkflow,
            { type: 'manual' },
            body.data || {},
        );

        return {
            message: 'Wait workflow executed - should be in WAITING status',
            workflowRunId: result.id,
            status: result.status,
            note: 'Use GET /orchestrator/run/:id to check status',
        };
    }

    /**
     * Resume a waiting workflow
     * POST /orchestrator/run/:id/resume
     */
    @Post('run/:id/resume')
    async resumeWorkflow(
        @Param('id') id: string,
        @Body() body: { resumeData?: Record<string, unknown> },
    ) {
        const result = await this.orchestrator.resumeWorkflow(id, body.resumeData || {});

        if (!result) {
            return { error: 'Could not resume workflow', id };
        }

        return {
            message: 'Workflow resumed',
            workflowRunId: result.id,
            status: result.status,
        };
    }
}
