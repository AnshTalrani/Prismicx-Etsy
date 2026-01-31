/**
 * Node Schema Registry
 * ---------------------
 * This is the "Mock Database" for node type definitions.
 * In Phase 2, this will be replaced with an API hook: useNodeSchemas()
 * 
 * Schema Structure:
 * - type: Unique identifier for the node type
 * - label: Display name shown in UI
 * - icon: Lucide icon name
 * - color: Tailwind gradient classes
 * - category: Grouping for the node palette
 * - fields: Configuration fields for the PropertyPanel
 */

import { LucideIcon, Zap, Send, Clock, GitBranch, Bot, CheckCircle, Mail, MessageSquare, Webhook, Calendar, UserCheck } from 'lucide-react';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface FieldOption {
  value: string;
  label: string;
}

export interface SchemaField {
  name: string;
  label: string;
  type: 'text' | 'select' | 'textarea' | 'toggle' | 'checkbox' | 'number' | 'slider' | 'section';
  required?: boolean;
  placeholder?: string;
  options?: FieldOption[];
  fields?: SchemaField[]; // For nested sections
  min?: number;
  max?: number;
  step?: number;
  default?: string | number | boolean;
}

export interface NodeSchema {
  type: string;
  label: string;
  icon: string;
  iconComponent: LucideIcon;
  color: string;
  category: 'triggers' | 'actions' | 'logic' | 'ai';
  description: string;
  fields: SchemaField[];
}

// ============================================================================
// NODE SCHEMAS
// ============================================================================

export const NODE_SCHEMAS: Record<string, NodeSchema> = {
  // ---------------------------------------------------------------------------
  // TRIGGER NODES - Entry points for workflows
  // ---------------------------------------------------------------------------
  trigger: {
    type: 'trigger',
    label: 'Trigger',
    icon: 'Zap',
    iconComponent: Zap,
    color: 'from-emerald-500 to-teal-500',
    category: 'triggers',
    description: 'Start your workflow when an event occurs',
    fields: [
      {
        name: 'trigger_type',
        label: 'Trigger Type',
        type: 'select',
        required: true,
        options: [
          { value: 'webhook', label: 'Webhook' },
          { value: 'schedule', label: 'Schedule' },
          { value: 'manual', label: 'Manual Trigger' },
          { value: 'event', label: 'System Event' },
        ],
      },
      {
        name: 'event_name',
        label: 'Event Name',
        type: 'text',
        placeholder: 'e.g., new_lead, form_submitted',
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        placeholder: 'Describe what triggers this workflow...',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // ACTION NODES - Perform operations
  // ---------------------------------------------------------------------------
  action: {
    type: 'action',
    label: 'Action',
    icon: 'Send',
    iconComponent: Send,
    color: 'from-violet-500 to-purple-600',
    category: 'actions',
    description: 'Perform an action like sending email or updating records',
    fields: [
      {
        name: 'action_type',
        label: 'Action Type',
        type: 'select',
        required: true,
        options: [
          { value: 'email', label: 'Send Email' },
          { value: 'slack', label: 'Slack Message' },
          { value: 'webhook', label: 'HTTP Request' },
          { value: 'crm_update', label: 'Update CRM' },
          { value: 'notification', label: 'Send Notification' },
        ],
      },
      {
        name: 'target',
        label: 'Recipient / Endpoint',
        type: 'text',
        required: true,
        placeholder: 'e.g., user@email.com or #channel',
      },
      {
        name: 'subject',
        label: 'Subject',
        type: 'text',
        placeholder: 'Email subject or message title',
      },
      {
        name: 'payload',
        label: 'Message Body',
        type: 'textarea',
        placeholder: 'Enter your message content...',
      },
      {
        name: 'retry_policy',
        label: 'Retry Policy',
        type: 'section',
        fields: [
          {
            name: 'enabled',
            label: 'Enable Retry',
            type: 'toggle',
            default: false,
          },
          {
            name: 'max_attempts',
            label: 'Max Attempts',
            type: 'number',
            min: 1,
            max: 10,
            default: 3,
          },
          {
            name: 'backoff_seconds',
            label: 'Backoff (seconds)',
            type: 'number',
            min: 1,
            max: 3600,
            default: 60,
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // WAIT NODES - Pause execution
  // ---------------------------------------------------------------------------
  wait: {
    type: 'wait',
    label: 'Wait',
    icon: 'Clock',
    iconComponent: Clock,
    color: 'from-blue-500 to-cyan-500',
    category: 'logic',
    description: 'Pause the workflow for a duration or until an event',
    fields: [
      {
        name: 'wait_type',
        label: 'Wait For',
        type: 'select',
        required: true,
        options: [
          { value: 'duration', label: 'Time Duration' },
          { value: 'signal', label: 'External Signal' },
          { value: 'datetime', label: 'Specific Date/Time' },
        ],
      },
      {
        name: 'duration_value',
        label: 'Duration',
        type: 'number',
        min: 1,
        placeholder: 'Enter duration...',
      },
      {
        name: 'duration_unit',
        label: 'Unit',
        type: 'select',
        options: [
          { value: 'seconds', label: 'Seconds' },
          { value: 'minutes', label: 'Minutes' },
          { value: 'hours', label: 'Hours' },
          { value: 'days', label: 'Days' },
        ],
        default: 'hours',
      },
      {
        name: 'signal_name',
        label: 'Signal Name',
        type: 'text',
        placeholder: 'e.g., user_replied, payment_received',
      },
      {
        name: 'timeout_enabled',
        label: 'Enable Timeout',
        type: 'toggle',
        default: true,
      },
      {
        name: 'timeout_hours',
        label: 'Timeout (hours)',
        type: 'number',
        min: 1,
        max: 720,
        default: 24,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // DECISION NODES - Conditional branching (if/else)
  // ---------------------------------------------------------------------------
  decision: {
    type: 'decision',
    label: 'Decision',
    icon: 'GitBranch',
    iconComponent: GitBranch,
    color: 'from-amber-500 to-orange-500',
    category: 'logic',
    description: 'Branch workflow based on conditions',
    fields: [
      {
        name: 'condition_type',
        label: 'Condition Type',
        type: 'select',
        required: true,
        options: [
          { value: 'field_equals', label: 'Field Equals Value' },
          { value: 'field_contains', label: 'Field Contains' },
          { value: 'field_exists', label: 'Field Exists' },
          { value: 'expression', label: 'Custom Expression' },
        ],
      },
      {
        name: 'field_name',
        label: 'Field Name',
        type: 'text',
        placeholder: 'e.g., status, email, tag',
      },
      {
        name: 'operator',
        label: 'Operator',
        type: 'select',
        options: [
          { value: 'equals', label: '=' },
          { value: 'not_equals', label: '≠' },
          { value: 'greater_than', label: '>' },
          { value: 'less_than', label: '<' },
          { value: 'contains', label: 'Contains' },
          { value: 'starts_with', label: 'Starts With' },
        ],
      },
      {
        name: 'compare_value',
        label: 'Compare Value',
        type: 'text',
        placeholder: 'Value to compare against',
      },
      {
        name: 'true_label',
        label: 'True Path Label',
        type: 'text',
        default: 'Yes',
        placeholder: 'Label for true branch',
      },
      {
        name: 'false_label',
        label: 'False Path Label',
        type: 'text',
        default: 'No',
        placeholder: 'Label for false branch',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // AI DECISION NODES - AI-powered routing with confidence
  // ---------------------------------------------------------------------------
  ai_decision: {
    type: 'ai_decision',
    label: 'AI Router',
    icon: 'Bot',
    iconComponent: Bot,
    color: 'from-pink-500 to-rose-500',
    category: 'ai',
    description: 'Use AI to analyze and route based on confidence',
    fields: [
      {
        name: 'ai_task',
        label: 'AI Task',
        type: 'select',
        required: true,
        options: [
          { value: 'classify', label: 'Classify Intent' },
          { value: 'sentiment', label: 'Sentiment Analysis' },
          { value: 'extract', label: 'Extract Information' },
          { value: 'generate', label: 'Generate Response' },
          { value: 'custom', label: 'Custom Prompt' },
        ],
      },
      {
        name: 'prompt',
        label: 'AI Instructions',
        type: 'textarea',
        required: true,
        placeholder: 'Describe what the AI should analyze or decide...',
      },
      {
        name: 'confidence_threshold',
        label: 'Confidence Threshold',
        type: 'slider',
        min: 0,
        max: 100,
        step: 5,
        default: 80,
      },
      {
        name: 'fallback_action',
        label: 'Low Confidence Action',
        type: 'select',
        options: [
          { value: 'human_review', label: 'Route to Human' },
          { value: 'retry', label: 'Retry with Different Prompt' },
          { value: 'default_path', label: 'Use Default Path' },
        ],
        default: 'human_review',
      },
      {
        name: 'model',
        label: 'AI Model',
        type: 'select',
        options: [
          { value: 'gpt-4', label: 'GPT-4 (High Quality)' },
          { value: 'gpt-3.5-turbo', label: 'GPT-3.5 (Fast)' },
          { value: 'claude-3', label: 'Claude 3' },
        ],
        default: 'gpt-4',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // APPROVAL NODES - Human-in-the-loop gates
  // ---------------------------------------------------------------------------
  approval: {
    type: 'approval',
    label: 'Approval',
    icon: 'CheckCircle',
    iconComponent: CheckCircle,
    color: 'from-indigo-500 to-violet-500',
    category: 'logic',
    description: 'Pause workflow for human approval',
    fields: [
      {
        name: 'approval_type',
        label: 'Approval Type',
        type: 'select',
        required: true,
        options: [
          { value: 'single', label: 'Single Approver' },
          { value: 'any', label: 'Any of Multiple' },
          { value: 'all', label: 'All Must Approve' },
          { value: 'majority', label: 'Majority Vote' },
        ],
      },
      {
        name: 'approvers',
        label: 'Approvers',
        type: 'text',
        required: true,
        placeholder: 'Email addresses (comma-separated)',
      },
      {
        name: 'title',
        label: 'Approval Title',
        type: 'text',
        required: true,
        placeholder: 'e.g., Review Marketing Campaign',
      },
      {
        name: 'message',
        label: 'Approval Message',
        type: 'textarea',
        placeholder: 'Provide context for the approver...',
      },
      {
        name: 'timeout_config',
        label: 'Timeout Settings',
        type: 'section',
        fields: [
          {
            name: 'timeout_enabled',
            label: 'Enable Timeout',
            type: 'toggle',
            default: true,
          },
          {
            name: 'timeout_hours',
            label: 'Timeout (hours)',
            type: 'number',
            min: 1,
            max: 168,
            default: 24,
          },
          {
            name: 'timeout_action',
            label: 'On Timeout',
            type: 'select',
            options: [
              { value: 'auto_approve', label: 'Auto-Approve' },
              { value: 'auto_reject', label: 'Auto-Reject' },
              { value: 'escalate', label: 'Escalate' },
            ],
            default: 'escalate',
          },
        ],
      },
    ],
  },
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get all node schemas as an array (useful for mapping in UI)
 */
export const getNodeSchemasList = (): NodeSchema[] => {
  return Object.values(NODE_SCHEMAS);
};

/**
 * Get node schemas grouped by category
 */
export const getNodeSchemasByCategory = (): Record<string, NodeSchema[]> => {
  const grouped: Record<string, NodeSchema[]> = {
    triggers: [],
    actions: [],
    logic: [],
    ai: [],
  };

  Object.values(NODE_SCHEMAS).forEach((schema) => {
    if (grouped[schema.category]) {
      grouped[schema.category].push(schema);
    }
  });

  return grouped;
};

/**
 * Get a specific node schema by type
 */
export const getNodeSchema = (type: string): NodeSchema | undefined => {
  return NODE_SCHEMAS[type];
};

/**
 * Check if a node type exists
 */
export const isValidNodeType = (type: string): boolean => {
  return type in NODE_SCHEMAS;
};

// Category labels for display
export const CATEGORY_LABELS: Record<string, string> = {
  triggers: 'Triggers',
  actions: 'Actions',
  logic: 'Logic & Flow',
  ai: 'AI & Intelligence',
};

export default NODE_SCHEMAS;
