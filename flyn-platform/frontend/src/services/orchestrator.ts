/**
 * Orchestrator Service
 * --------------------
 * Frontend API client for the FSD1 Automation Orchestrator backend.
 * Handles workflow execution, status tracking, and resumption.
 */

import { API_BASE_URL } from '@/lib/api';
import { CompiledWorkflow } from '@/utils/flowCompiler';

// ============================================================================
// TYPES
// ============================================================================

export interface WorkflowRun {
    id: string;
    workflowId: string;
    status: WorkflowRunStatus;
    currentNodes: string[];
    context: {
        variables: Record<string, unknown>;
        nodeOutputs: Record<string, unknown>;
    };
    startedAt: string;
    completedAt?: string;
    error?: {
        nodeId: string;
        message: string;
        code: string;
    };
}

export type WorkflowRunStatus =
    | 'pending'
    | 'running'
    | 'waiting'
    | 'completed'
    | 'failed'
    | 'cancelled';

export interface NodeRunHistory {
    nodeId: string;
    status: string;
    input: Record<string, unknown>;
    output?: Record<string, unknown>;
    error?: { code: string; message: string };
    startedAt: string;
    completedAt?: string;
    durationMs?: number;
}

export interface ExecuteWorkflowResponse {
    message: string;
    workflowRunId: string;
    status: WorkflowRunStatus;
    currentNodes?: string[];
}

export interface ExecutionHistoryResponse {
    workflowRunId: string;
    nodeRuns: NodeRunHistory[];
}

// ============================================================================
// API CLIENT
// ============================================================================

class OrchestratorApiClient {
    private baseUrl = `${API_BASE_URL}/orchestrator`;

    /**
     * Execute the test workflow (for debugging)
     */
    async executeTestWorkflow(data?: Record<string, unknown>): Promise<ExecuteWorkflowResponse> {
        const response = await fetch(`${this.baseUrl}/test`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data }),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(error.message || 'Failed to execute test workflow');
        }

        return response.json();
    }

    /**
     * Execute a compiled workflow from the visual builder
     */
    async executeWorkflow(
        workflow: CompiledWorkflow,
        triggerData?: Record<string, unknown>
    ): Promise<ExecuteWorkflowResponse> {
        // Transform frontend CompiledWorkflow to backend format
        const backendWorkflow = this.transformToBackendFormat(workflow);

        const response = await fetch(`${this.baseUrl}/execute`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                workflow: backendWorkflow,
                triggerData: triggerData || {},
            }),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(error.message || 'Failed to execute workflow');
        }

        return response.json();
    }

    /**
     * Get workflow run status
     */
    async getWorkflowRun(runId: string): Promise<WorkflowRun> {
        const response = await fetch(`${this.baseUrl}/run/${runId}`);

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(error.message || 'Failed to get workflow run');
        }

        return response.json();
    }

    /**
     * Get execution history for a workflow run
     */
    async getExecutionHistory(runId: string): Promise<ExecutionHistoryResponse> {
        const response = await fetch(`${this.baseUrl}/run/${runId}/history`);

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(error.message || 'Failed to get execution history');
        }

        return response.json();
    }

    /**
     * Resume a waiting workflow
     */
    async resumeWorkflow(
        runId: string,
        resumeData?: Record<string, unknown>
    ): Promise<{ message: string; workflowRunId: string; status: string }> {
        const response = await fetch(`${this.baseUrl}/run/${runId}/resume`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resumeData }),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(error.message || 'Failed to resume workflow');
        }

        return response.json();
    }

    /**
     * Transform frontend CompiledWorkflow to backend CompiledWorkflow format
     */
    private transformToBackendFormat(frontendWorkflow: CompiledWorkflow) {
        // Find trigger nodes and end nodes
        const triggerNodes = frontendWorkflow.nodes.filter(n => n.type === 'trigger');
        const startNodeId = triggerNodes.length > 0 ? triggerNodes[0].id : frontendWorkflow.nodes[0]?.id;

        // Nodes with no outgoing edges are end nodes
        const nodesWithOutgoing = new Set(frontendWorkflow.edges.map(e => e.source));
        const endNodeIds = frontendWorkflow.nodes
            .filter(n => !nodesWithOutgoing.has(n.id))
            .map(n => n.id);

        return {
            id: frontendWorkflow.workflow_id,
            name: `Workflow ${frontendWorkflow.workflow_id}`,
            version: frontendWorkflow.version,
            tenantId: localStorage.getItem('tenantId') || 'default-tenant',
            compiled_nodes: frontendWorkflow.nodes.map(node => ({
                id: node.id,
                type: this.mapNodeType(node.type),
                name: node.type.charAt(0).toUpperCase() + node.type.slice(1),
                config: this.transformNodeConfig(node.type, node.config),
                position: node.position,
            })),
            compiled_edges: frontendWorkflow.edges.map(edge => ({
                id: edge.id,
                source: edge.source,
                target: edge.target,
                sourceHandle: edge.sourceHandle,
            })),
            execution_plan: {
                startNodeId,
                endNodeIds,
                nodeOrder: frontendWorkflow.nodes.map(n => n.id),
                parallelPaths: [],
            },
            metadata: {
                createdAt: new Date(frontendWorkflow.created_at),
                updatedAt: new Date(),
                createdBy: 'visual-builder',
                description: 'Created from Visual Workflow Builder',
            },
        };
    }

    /**
     * Map frontend node types to backend node types
     */
    private mapNodeType(frontendType: string): string {
        const typeMap: Record<string, string> = {
            'ai_decision': 'condition', // Map AI decision to condition for now
            'decision': 'condition',
        };
        return typeMap[frontendType] || frontendType;
    }

    /**
     * Transform node config from frontend snake_case to backend camelCase
     */
    private transformNodeConfig(nodeType: string, config: Record<string, unknown>): Record<string, unknown> {
        switch (nodeType) {
            case 'trigger':
                return {
                    triggerType: config.trigger_type || 'manual',
                    eventName: config.event_name,
                    description: config.description,
                };

            case 'action':
                // Map frontend action types to backend action types
                let actionType = config.action_type || 'log';
                if (actionType === 'webhook') {
                    actionType = 'http_request'; // Backend expects 'http_request'
                }

                // For HTTP requests, map 'target' to 'url' and 'payload' to 'body'
                if (actionType === 'http_request') {
                    return {
                        actionType,
                        url: config.target, // Backend expects 'url', frontend uses 'target'
                        method: 'POST', // Default to POST for HTTP requests
                        body: config.payload ? JSON.parse(config.payload as string) : undefined, // Backend expects 'body' as object
                        subject: config.subject,
                        retryPolicy: config.retry_policy,
                    };
                }

                return {
                    actionType,
                    target: config.target,
                    subject: config.subject,
                    payload: config.payload,
                    retryPolicy: config.retry_policy,
                };

            case 'wait':
                return {
                    waitType: config.wait_type || 'duration',
                    duration: config.duration_value || 5,
                    unit: config.duration_unit || 'seconds',
                    signalName: config.signal_name,
                    timeout: config.timeout_enabled ? (config.timeout_hours as number) * 60 * 60 * 1000 : undefined,
                };

            case 'decision':
            case 'ai_decision':
                return {
                    conditionType: config.condition_type || 'expression',
                    conditions: [
                        {
                            type: config.condition_type === 'field_exists' ? 'field_exists' : 'field_comparison',
                            field: config.field_name,
                            operator: config.operator || '==',
                            value: config.compare_value,
                        },
                    ],
                    defaultPath: null,
                    // AI-specific fields
                    aiTask: config.ai_task,
                    prompt: config.prompt,
                    confidenceThreshold: config.confidence_threshold,
                    fallbackAction: config.fallback_action,
                    model: config.model,
                };

            case 'approval':
                return {
                    approvalType: config.approval_type || 'single',
                    approvers: typeof config.approvers === 'string'
                        ? config.approvers.split(',').map((s: string) => s.trim())
                        : config.approvers || [],
                    title: config.title,
                    message: config.message,
                    timeout: config.timeout_config,
                };

            default:
                // Return config as-is for unknown types
                return config;
        }
    }
}

// Export singleton instance
export const orchestratorService = new OrchestratorApiClient();
