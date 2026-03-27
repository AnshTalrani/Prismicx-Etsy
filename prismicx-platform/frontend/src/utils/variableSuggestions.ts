/**
 * Variable Suggestions Utility
 * ----------------------------
 * Generates dynamic variable suggestions based on upstream nodes in the flow.
 * Supports template syntax like {{node_type.field}}
 *
 * When real test-run data is available, suggestions are built from actual
 * execution output keys instead of static guesses.
 */

import { FlowNode } from '@/hooks/useFlowStore';
import { Edge } from '@xyflow/react';
import { NodeOutputMap, extractOutputPaths } from '@/hooks/useTestRunStore';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface VariableSuggestion {
  value: string;
  label: string;
  description: string;
  category: string;
  nodeId: string;
  nodeLabel: string;
}

// ============================================================================
// NODE OUTPUT DEFINITIONS
// ============================================================================

/**
 * Define what outputs each node type provides
 */
const NODE_OUTPUTS: Record<string, { field: string; label: string; description: string }[]> = {
  trigger: [
    { field: 'data', label: 'Trigger Data', description: 'Full payload from trigger event' },
    { field: 'timestamp', label: 'Timestamp', description: 'When the trigger fired' },
    { field: 'source', label: 'Source', description: 'Origin of the trigger' },
  ],
  query_records: [
    { field: 'data', label: 'Records', description: 'Array of fetched records' },
    { field: 'count', label: 'Record Count', description: 'Number of records returned' },
    { field: 'first', label: 'First Record', description: 'First record in results' },
    { field: 'last', label: 'Last Record', description: 'Last record in results' },
  ],
  iterator: [
    { field: 'item', label: 'Current Item', description: 'Current item in the loop' },
    { field: 'index', label: 'Index', description: 'Current iteration index' },
    { field: 'total', label: 'Total Items', description: 'Total number of items' },
    { field: 'isFirst', label: 'Is First', description: 'True if first iteration' },
    { field: 'isLast', label: 'Is Last', description: 'True if last iteration' },
  ],
  action: [
    { field: 'response', label: 'Response', description: 'Response from the action' },
    { field: 'success', label: 'Success', description: 'Whether action succeeded' },
    { field: 'error', label: 'Error', description: 'Error message if failed' },
  ],
  ai_action: [
    { field: 'result', label: 'AI Result', description: 'Output from AI action' },
    { field: 'draft', label: 'Draft Content', description: 'AI-generated draft' },
    { field: 'confidence', label: 'Confidence', description: 'AI confidence score' },
    { field: 'reasoning', label: 'Reasoning', description: 'AI explanation' },
  ],
  ai_decision: [
    { field: 'decision', label: 'Decision', description: 'AI decision result' },
    { field: 'confidence', label: 'Confidence', description: 'Confidence score (0-100)' },
    { field: 'analysis', label: 'Analysis', description: 'AI analysis text' },
    { field: 'path', label: 'Chosen Path', description: 'Which branch was selected' },
  ],
  decision: [
    { field: 'result', label: 'Result', description: 'Condition result (true/false)' },
    { field: 'path', label: 'Path', description: 'Which path was taken' },
  ],
  wait: [
    { field: 'completed', label: 'Completed', description: 'Wait completed successfully' },
    { field: 'duration', label: 'Duration', description: 'Actual wait duration' },
  ],
  approval: [
    { field: 'approved', label: 'Approved', description: 'Whether approved or rejected' },
    { field: 'approver', label: 'Approver', description: 'Who approved/rejected' },
    { field: 'comments', label: 'Comments', description: 'Approver comments' },
    { field: 'timestamp', label: 'Timestamp', description: 'When approval was given' },
  ],
};

// Common record fields for data nodes
const RECORD_FIELDS = [
  { field: 'id', label: 'ID', description: 'Record ID' },
  { field: 'name', label: 'Name', description: 'Record name' },
  { field: 'email', label: 'Email', description: 'Email address' },
  { field: 'status', label: 'Status', description: 'Current status' },
  { field: 'created_at', label: 'Created At', description: 'Creation timestamp' },
  { field: 'updated_at', label: 'Updated At', description: 'Last update timestamp' },
];

// ============================================================================
// GRAPH TRAVERSAL
// ============================================================================

/**
 * Get all upstream nodes (nodes that come before this node in the flow)
 */
export const getUpstreamNodes = (
  currentNodeId: string,
  nodes: FlowNode[],
  edges: Edge[]
): FlowNode[] => {
  const upstream: FlowNode[] = [];
  const visited = new Set<string>();

  const traverse = (nodeId: string) => {
    if (visited.has(nodeId)) return;
    visited.add(nodeId);

    // Find edges that lead TO this node
    const incomingEdges = edges.filter((edge) => edge.target === nodeId);

    incomingEdges.forEach((edge) => {
      const sourceNode = nodes.find((n) => n.id === edge.source);
      if (sourceNode) {
        upstream.push(sourceNode);
        traverse(sourceNode.id);
      }
    });
  };

  traverse(currentNodeId);
  return upstream;
};

/**
 * Generate a clean node reference name from the node
 */
const getNodeReferenceName = (node: FlowNode): string => {
  // Use node type + simplified id for unique reference
  const nodeType = node.data.nodeType;
  const shortId = node.id.replace('node_', '').slice(-4);
  return `${nodeType}_${shortId}`;
};

// ============================================================================
// MAIN FUNCTION
// ============================================================================

/**
 * Generate variable suggestions for a given node based on its upstream nodes
 */
export const getVariableSuggestions = (
  currentNodeId: string,
  nodes: FlowNode[],
  edges: Edge[]
): VariableSuggestion[] => {
  const suggestions: VariableSuggestion[] = [];
  const upstreamNodes = getUpstreamNodes(currentNodeId, nodes, edges);

  upstreamNodes.forEach((node) => {
    const nodeType = node.data.nodeType;
    const nodeLabel = node.data.label || nodeType;
    const refName = getNodeReferenceName(node);
    const outputs = NODE_OUTPUTS[nodeType] || [];

    // Add standard outputs for this node type
    outputs.forEach((output) => {
      suggestions.push({
        value: `{{${refName}.${output.field}}}`,
        label: `${nodeLabel} → ${output.label}`,
        description: output.description,
        category: nodeLabel,
        nodeId: node.id,
        nodeLabel,
      });
    });

    // For query_records, also add nested record field suggestions
    if (nodeType === 'query_records') {
      RECORD_FIELDS.forEach((field) => {
        suggestions.push({
          value: `{{${refName}.item.${field.field}}}`,
          label: `${nodeLabel} → Item ${field.label}`,
          description: `${field.description} (when iterating)`,
          category: `${nodeLabel} - Record Fields`,
          nodeId: node.id,
          nodeLabel,
        });
      });
    }

    // For iterator, add item field access
    if (nodeType === 'iterator') {
      RECORD_FIELDS.forEach((field) => {
        suggestions.push({
          value: `{{item.${field.field}}}`,
          label: `Loop Item → ${field.label}`,
          description: field.description,
          category: 'Current Loop Item',
          nodeId: node.id,
          nodeLabel,
        });
      });
    }
  });

  // Add global context variables
  suggestions.push(
    {
      value: '{{workflow.id}}',
      label: 'Workflow ID',
      description: 'Current workflow run ID',
      category: 'Global',
      nodeId: '',
      nodeLabel: 'Global',
    },
    {
      value: '{{workflow.timestamp}}',
      label: 'Workflow Timestamp',
      description: 'When this workflow run started',
      category: 'Global',
      nodeId: '',
      nodeLabel: 'Global',
    },
    {
      value: '{{env.current_user}}',
      label: 'Current User',
      description: 'The user who triggered this workflow',
      category: 'Environment',
      nodeId: '',
      nodeLabel: 'Environment',
    }
  );

  return suggestions;
};

/**
 * Group suggestions by category for display
 */
export const groupSuggestionsByCategory = (
  suggestions: VariableSuggestion[]
): Record<string, VariableSuggestion[]> => {
  const grouped: Record<string, VariableSuggestion[]> = {};

  suggestions.forEach((suggestion) => {
    if (!grouped[suggestion.category]) {
      grouped[suggestion.category] = [];
    }
    grouped[suggestion.category].push(suggestion);
  });

  return grouped;
};

// ============================================================================
// REAL DATA — Powered by Test Run Outputs
// ============================================================================

/**
 * Generate variable suggestions from REAL test run data.
 * Falls back to the static schema-based suggestions when no test data exists.
 */
export const getVariableSuggestionsWithTestData = (
  currentNodeId: string,
  nodes: FlowNode[],
  edges: Edge[],
  nodeOutputs: NodeOutputMap,
): VariableSuggestion[] => {
  const suggestions: VariableSuggestion[] = [];
  const upstreamNodes = getUpstreamNodes(currentNodeId, nodes, edges);

  upstreamNodes.forEach((node) => {
    const nodeLabel = node.data.label || node.data.nodeType;
    const output = nodeOutputs[node.id];

    if (output != null) {
      // ── We have REAL data for this node ──
      const paths = extractOutputPaths(output);
      const category = `✅ ${nodeLabel} (Test Data)`;

      paths.forEach((p) => {
        // Skip array/object summary entries (user wants leaf values)
        if (p.type === 'object') return;

        const displayValue =
          p.value === null
            ? 'null'
            : p.type === 'array'
              ? String(p.value)
              : String(p.value).length > 50
                ? String(p.value).slice(0, 50) + '…'
                : String(p.value);

        suggestions.push({
          value: `{{${node.id}.${p.path}}}`,
          label: `${nodeLabel} → ${p.path}`,
          description: `= ${displayValue}`,
          category,
          nodeId: node.id,
          nodeLabel,
        });
      });
    } else {
      // ── Fallback to static schema guesses ──
      const refName = getNodeReferenceName(node);
      const outputs = NODE_OUTPUTS[node.data.nodeType] || [];

      outputs.forEach((o) => {
        suggestions.push({
          value: `{{${refName}.${o.field}}}`,
          label: `${nodeLabel} → ${o.label}`,
          description: o.description,
          category: `${nodeLabel} (schema)`,
          nodeId: node.id,
          nodeLabel,
        });
      });
    }
  });

  // Global context variables
  suggestions.push(
    {
      value: '{{workflow.id}}',
      label: 'Workflow ID',
      description: 'Current workflow run ID',
      category: 'Global',
      nodeId: '',
      nodeLabel: 'Global',
    },
    {
      value: '{{workflow.timestamp}}',
      label: 'Workflow Timestamp',
      description: 'When this workflow run started',
      category: 'Global',
      nodeId: '',
      nodeLabel: 'Global',
    },
    {
      value: '{{env.current_user}}',
      label: 'Current User',
      description: 'The user who triggered this workflow',
      category: 'Environment',
      nodeId: '',
      nodeLabel: 'Environment',
    },
  );

  return suggestions;
};

export default getVariableSuggestions;
