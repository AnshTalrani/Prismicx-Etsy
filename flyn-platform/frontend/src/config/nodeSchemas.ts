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

import { LucideIcon, Zap, Send, Clock, GitBranch, Bot, CheckCircle, Mail, MessageSquare, Webhook, Calendar, UserCheck, Database, Repeat, Sparkles, GitMerge, StopCircle, SplitSquareHorizontal, Users, Table2, CircleDot, Phone, Radio, Briefcase, Heart, Wrench, GraduationCap, Inbox, Reply, MessageCircle, SmartphoneNfc } from 'lucide-react';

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
  type: 'text' | 'select' | 'textarea' | 'toggle' | 'checkbox' | 'number' | 'slider' | 'section' | 'dynamic_group';
  required?: boolean;
  placeholder?: string;
  options?: FieldOption[];
  fields?: SchemaField[]; // For nested sections
  // dynamic_group: renders different sub-fields based on the value of watchField
  watchField?: string;
  conditionalFields?: Record<string, SchemaField[]>;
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
  category: 'triggers' | 'actions' | 'logic' | 'ai' | 'data' | 'plugins';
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
          { value: 'log', label: 'Log Message' },
          { value: 'transform', label: 'Transform Data' },
        ],
      },
      {
        name: 'method',
        label: 'HTTP Method',
        type: 'select',
        default: 'GET',
        options: [
          { value: 'GET', label: 'GET' },
          { value: 'POST', label: 'POST' },
          { value: 'PUT', label: 'PUT' },
          { value: 'DELETE', label: 'DELETE' },
          { value: 'PATCH', label: 'PATCH' },
        ],
      },
      {
        name: 'target',
        label: 'Recipient / Endpoint',
        type: 'text',
        placeholder: 'e.g., user@email.com or #channel (not needed for Log)',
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
        name: 'headers',
        label: 'Request Headers (JSON)',
        type: 'textarea',
        placeholder: '{"Authorization": "Bearer {{token}}"}',
      },
      {
        name: 'query_params',
        label: 'Query Parameters (JSON)',
        type: 'textarea',
        placeholder: '{"page": "1", "limit": "10"}',
      },
      {
        name: 'transform_config',
        label: 'Transform Script',
        type: 'dynamic_group',
        watchField: 'action_type',
        conditionalFields: {
          transform: [
            {
              name: 'script',
              label: 'Transform Script (JS)',
              type: 'textarea',
              placeholder:
                `// Available: inputs — an object keyed by upstream node IDs
// Must end with a return statement

const customers = inputs['pg_ai_1'].result || [];
const orderMap = {};
for (const o of (inputs['mysql_ai_1'].result || [])) {
  orderMap[String(o.customer_id)] = o;
}
return customers.map(c => ({
  ...c,
  total_orders:   orderMap[String(c.id)]?.total_orders  || 0,
  total_revenue:  orderMap[String(c.id)]?.total_revenue || 0,
  last_order_date: orderMap[String(c.id)]?.last_order_date || null,
  lead_score: Math.min(100, Math.round(
    parseFloat(orderMap[String(c.id)]?.total_revenue || 0) / 1000
  ))
}));`,
            },
          ],
        },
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
          { value: 'signal', label: 'Wait for Event' },
          { value: 'datetime', label: 'Specific Date/Time' },
          { value: 'user_reply', label: 'Wait for User Reply (Chatwoot)' },
          { value: 'call_end', label: 'Wait for Call End' },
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
        name: 'datetime',
        label: 'Date & Time',
        type: 'text',
        placeholder: '2025-12-31T23:59:00Z (ISO 8601)',
      },
      {
        name: 'signal_name',
        label: 'Event Name',
        type: 'text',
        placeholder: 'e.g., user_replied, payment_received',
      },
      {
        name: 'conversation_id',
        label: 'Conversation ID',
        type: 'text',
        placeholder: '{{trigger.conversationId}}',
      },
      {
        name: 'call_id',
        label: 'Call ID',
        type: 'text',
        placeholder: '{{trigger.callId}}',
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
          { value: 'greater_or_equal', label: '≥' },
          { value: 'less_or_equal', label: '≤' },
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
        label: 'Approvers (Users)',
        type: 'text',
        required: true,
        placeholder: 'Email addresses (comma-separated)',
      },
      {
        name: 'approver_roles',
        label: 'Approver Roles',
        type: 'text',
        placeholder: 'admin, manager, reviewer (comma-separated)',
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

  // ---------------------------------------------------------------------------
  // QUERY RECORDS NODE - Fetch data from Business OS database
  // ---------------------------------------------------------------------------
  query_records: {
    type: 'query_records',
    label: 'Query Records',
    icon: 'Database',
    iconComponent: Database,
    color: 'from-cyan-500 to-blue-600',
    category: 'data',
    description: 'Fetch data from the Business OS database.',
    fields: [
      {
        name: 'resource',
        label: 'Resource',
        type: 'select',
        required: true,
        options: [
          { value: 'accounts', label: 'Accounts' },
          { value: 'leads', label: 'Leads' },
          { value: 'tickets', label: 'Tickets' },
          { value: 'contacts', label: 'Contacts' },
          { value: 'deals', label: 'Deals' },
          { value: 'tasks', label: 'Tasks' },
        ],
      },
      {
        name: 'operation',
        label: 'Operation',
        type: 'select',
        required: true,
        options: [
          { value: 'list', label: 'List' },
          { value: 'get', label: 'Get' },
          { value: 'create', label: 'Create' },
          { value: 'update', label: 'Update' },
          { value: 'delete', label: 'Delete' },
        ],
      },
      {
        name: 'limit',
        label: 'Limit',
        type: 'number',
        min: 1,
        max: 1000,
        default: 10,
        placeholder: 'Max records to fetch',
      },
      {
        name: 'filter_field',
        label: 'Filter Field',
        type: 'text',
        placeholder: 'e.g., status, owner_id',
      },
      {
        name: 'filter_value',
        label: 'Filter Value',
        type: 'text',
        placeholder: 'Value to filter by',
      },
      {
        name: 'sort_by',
        label: 'Sort By',
        type: 'text',
        placeholder: 'e.g., created_at, name',
      },
      {
        name: 'sort_order',
        label: 'Sort Order',
        type: 'select',
        options: [
          { value: 'asc', label: 'Ascending' },
          { value: 'desc', label: 'Descending' },
        ],
        default: 'desc',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // ITERATOR NODE - Loop through a list of items
  // ---------------------------------------------------------------------------
  iterator: {
    type: 'iterator',
    label: 'Iterator',
    icon: 'Repeat',
    iconComponent: Repeat,
    color: 'from-orange-500 to-amber-500',
    category: 'logic',
    description: 'Loop through a list of items. Outputs {{item}} for the next steps.',
    fields: [
      {
        name: 'loop_type',
        label: 'Loop Type',
        type: 'select',
        required: true,
        default: 'forEach',
        options: [
          { value: 'forEach', label: 'For Each Item' },
          { value: 'times', label: 'Repeat N Times' },
          { value: 'while', label: 'While Condition' },
        ],
      },
      {
        name: 'list_source',
        label: 'List Source',
        type: 'text',
        required: true,
        placeholder: '{{query_node.data}}',
      },
      {
        name: 'item_variable',
        label: 'Item Variable Name',
        type: 'text',
        default: 'item',
        placeholder: 'Variable name for each item',
      },
      {
        name: 'index_variable',
        label: 'Index Variable Name',
        type: 'text',
        default: 'index',
        placeholder: 'Variable name for index',
      },
      {
        name: 'iterations',
        label: 'Number of Iterations',
        type: 'number',
        min: 1,
        max: 10000,
        default: 10,
        placeholder: 'Number of times to repeat',
      },
      {
        name: 'condition',
        label: 'While Condition',
        type: 'text',
        placeholder: '{{counter}} < {{total}}',
      },
      {
        name: 'max_iterations',
        label: 'Max Iterations',
        type: 'number',
        min: 1,
        max: 10000,
        default: 100,
        placeholder: 'Safety limit for iterations',
      },
      {
        name: 'continue_on_error',
        label: 'Continue on Item Error',
        type: 'toggle',
        default: true,
      },
      {
        name: 'parallel_execution',
        label: 'Parallel Execution',
        type: 'toggle',
        default: false,
      },
      {
        name: 'batch_size',
        label: 'Batch Size (if parallel)',
        type: 'number',
        min: 1,
        max: 50,
        default: 5,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // AI ACTION NODE - AI converts text to plugin actions
  // ---------------------------------------------------------------------------
  ai_action: {
    type: 'ai_action',
    label: 'AI Action',
    icon: 'Sparkles',
    iconComponent: Sparkles,
    color: 'from-purple-500 to-pink-600',
    category: 'ai',
    description: 'AI converts your text into a plugin action.',
    fields: [
      {
        name: 'instruction',
        label: 'What should AI do?',
        type: 'textarea',
        required: true,
        placeholder: 'Describe the action in natural language...\n\nExample: "Send a follow-up email to this lead with a personalized discount offer based on their browsing history"',
      },
      {
        name: 'target_plugin',
        label: 'Target Plugin',
        type: 'select',
        required: true,
        options: [
          { value: 'core_crm', label: 'Core CRM' },
          { value: 'hr_module', label: 'HR Module' },
          { value: 'gmail_plugin', label: 'Gmail Plugin' },
          { value: 'slack_plugin', label: 'Slack Plugin' },
          { value: 'calendar_plugin', label: 'Calendar Plugin' },
          { value: 'analytics_plugin', label: 'Analytics Plugin' },
          { value: 'billing_plugin', label: 'Billing Plugin' },
        ],
      },
      {
        name: 'risk_level',
        label: 'Permission Level',
        type: 'select',
        required: true,
        options: [
          { value: 'read_only', label: 'Read Only' },
          { value: 'allow_actions', label: 'Allow Actions' },
          { value: 'full_access', label: 'Full Access (Admin)' },
        ],
        default: 'read_only',
      },
      {
        name: 'context_data',
        label: 'Context Data',
        type: 'textarea',
        placeholder: 'Additional context or variables to pass to AI...\n\nExample: {{lead.name}}, {{lead.email}}, {{previous_interactions}}',
      },
      {
        name: 'require_confirmation',
        label: 'Require Human Confirmation',
        type: 'toggle',
        default: true,
      },
      {
        name: 'fallback_behavior',
        label: 'On AI Uncertainty',
        type: 'select',
        options: [
          { value: 'ask_human', label: 'Ask Human for Help' },
          { value: 'skip', label: 'Skip Action' },
          { value: 'use_default', label: 'Use Default Action' },
          { value: 'retry', label: 'Retry with Clarification' },
        ],
        default: 'ask_human',
      },
      {
        name: 'max_retries',
        label: 'Max Retries',
        type: 'number',
        min: 0,
        max: 5,
        default: 2,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // MONGODB QUERY NODE - Execute MongoDB queries in workflows
  // ---------------------------------------------------------------------------
  mongodb: {
    type: 'mongodb',
    label: 'MongoDB Query',
    icon: 'Database',
    iconComponent: Database,
    color: 'from-green-500 to-emerald-600',
    category: 'data',
    description: 'Execute MongoDB queries and retrieve data for workflow processing.',
    fields: [
      {
        name: 'database',
        label: 'Database Name',
        type: 'text',
        required: true,
        placeholder: 'e.g., my_database',
      },
      {
        name: 'collection',
        label: 'Collection',
        type: 'text',
        required: true,
        placeholder: 'e.g., users, orders',
      },
      {
        name: 'operation',
        label: 'Operation',
        type: 'select',
        required: true,
        options: [
          { value: 'find', label: 'Find (Multiple Documents)' },
          { value: 'findOne', label: 'Find One (Single Document)' },
          { value: 'aggregate', label: 'Aggregate Pipeline' },
          { value: 'count', label: 'Count Documents' },
        ],
        default: 'find',
      },
      {
        name: 'use_ai_query',
        label: 'Use AI-Generated Query',
        type: 'toggle',
        default: false,
      },
      {
        name: 'ai_query_source',
        label: 'Describe your query',
        type: 'text',
        placeholder: 'e.g., users living in India above age 45',
      },
      {
        name: 'query',
        label: 'Query Filter (JSON)',
        type: 'textarea',
        placeholder: '{ "country": "India", "age": { "$gt": 20 } }',
      },
      {
        name: 'projection',
        label: 'Projection (JSON)',
        type: 'textarea',
        placeholder: '{ "email": 1, "name": 1, "_id": 0 }',
      },
      {
        name: 'sort',
        label: 'Sort (JSON)',
        type: 'textarea',
        placeholder: '{ "createdAt": -1 }',
      },
      {
        name: 'limit',
        label: 'Limit',
        type: 'number',
        min: 1,
        max: 10000,
        default: 100,
        placeholder: 'Max documents to return',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // POSTGRESQL QUERY NODE - Execute PostgreSQL queries in workflows
  // ---------------------------------------------------------------------------
  postgresql: {
    type: 'postgresql',
    label: 'PostgreSQL Query',
    icon: 'Table2',
    iconComponent: Table2,
    color: 'from-blue-500 to-indigo-600',
    category: 'data',
    description: 'Execute PostgreSQL queries — manual SQL or AI-generated from natural language.',
    fields: [
      {
        name: 'connectionString',
        label: 'Connection String',
        type: 'text',
        placeholder: 'postgresql://user:password@localhost:5434/flyn_data',
      },
      {
        name: 'host',
        label: 'Host',
        type: 'text',
        placeholder: 'localhost (used if Connection String is empty)',
      },
      {
        name: 'port',
        label: 'Port',
        type: 'number',
        default: 5434,
        placeholder: '5434',
      },
      {
        name: 'database',
        label: 'Database',
        type: 'text',
        placeholder: 'e.g., flyn_data',
      },
      {
        name: 'user',
        label: 'User',
        type: 'text',
        placeholder: 'flyn',
      },
      {
        name: 'password',
        label: 'Password',
        type: 'text',
        placeholder: 'password',
      },
      {
        name: 'table',
        label: 'Table (for AI schema context)',
        type: 'text',
        placeholder: 'e.g., users, orders',
      },
      {
        name: 'useAiQuery',
        label: 'Use AI-Generated Query',
        type: 'toggle',
        default: false,
      },
      {
        name: 'aiQueryPrompt',
        label: 'Describe your query',
        type: 'text',
        placeholder: 'e.g., all users older than 30 sorted by name',
      },
      {
        name: 'query',
        label: 'SQL Query (manual)',
        type: 'textarea',
        placeholder: 'SELECT * FROM users WHERE age > $1',
      },
      {
        name: 'params',
        label: 'Query Parameters (JSON array)',
        type: 'textarea',
        placeholder: '[30]',
      },
      {
        name: 'limit',
        label: 'Limit',
        type: 'number',
        min: 1,
        max: 10000,
        default: 100,
        placeholder: 'Max rows to return',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // MYSQL QUERY NODE - Execute MySQL queries in workflows
  // ---------------------------------------------------------------------------
  mysql: {
    type: 'mysql',
    label: 'MySQL Query',
    icon: 'CircleDot',
    iconComponent: CircleDot,
    color: 'from-orange-500 to-amber-600',
    category: 'data',
    description: 'Execute MySQL queries — manual SQL or AI-generated from natural language.',
    fields: [
      {
        name: 'connectionString',
        label: 'Connection String',
        type: 'text',
        placeholder: 'mysql://user:password@localhost:3307/flyn_data',
      },
      {
        name: 'host',
        label: 'Host',
        type: 'text',
        placeholder: 'localhost (used if Connection String is empty)',
      },
      {
        name: 'port',
        label: 'Port',
        type: 'number',
        default: 3307,
        placeholder: '3307',
      },
      {
        name: 'database',
        label: 'Database',
        type: 'text',
        placeholder: 'e.g., flyn_data',
      },
      {
        name: 'user',
        label: 'User',
        type: 'text',
        placeholder: 'flyn',
      },
      {
        name: 'password',
        label: 'Password',
        type: 'text',
        placeholder: 'password',
      },
      {
        name: 'table',
        label: 'Table (for AI schema context)',
        type: 'text',
        placeholder: 'e.g., users, orders',
      },
      {
        name: 'useAiQuery',
        label: 'Use AI-Generated Query',
        type: 'toggle',
        default: false,
      },
      {
        name: 'aiQueryPrompt',
        label: 'Describe your query',
        type: 'text',
        placeholder: 'e.g., all orders placed this month above $100',
      },
      {
        name: 'query',
        label: 'SQL Query (manual)',
        type: 'textarea',
        placeholder: 'SELECT * FROM orders WHERE total > ?',
      },
      {
        name: 'params',
        label: 'Query Parameters (JSON array)',
        type: 'textarea',
        placeholder: '[100]',
      },
      {
        name: 'limit',
        label: 'Limit',
        type: 'number',
        min: 1,
        max: 10000,
        default: 100,
        placeholder: 'Max rows to return',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // MERGE NODE — visual join of two upstream datasets, no scripting needed
  // ---------------------------------------------------------------------------
  merge: {
    type: 'merge',
    label: 'Merge / Join',
    icon: 'GitMerge',
    iconComponent: GitMerge,
    color: 'from-teal-500 to-cyan-600',
    category: 'data',
    description: 'Join two upstream datasets by a shared key and add computed fields — no scripting needed.',
    fields: [
      // ── Left dataset ──────────────────────────────────────────────────────
      {
        name: 'leftSourceId',
        label: 'Left Dataset — Node ID',
        type: 'text',
        required: true,
        placeholder: 'e.g.  pg_ai_1  (copy from the upstream node)',
      },
      {
        name: 'leftPath',
        label: 'Left Data Path',
        type: 'text',
        placeholder: 'result  (the field inside the node output that holds the array)',
        default: 'result',
      },
      {
        name: 'leftKey',
        label: 'Left Join Key',
        type: 'text',
        required: true,
        placeholder: 'e.g.  id',
      },
      // ── Right dataset ─────────────────────────────────────────────────────
      {
        name: 'rightSourceId',
        label: 'Right Dataset — Node ID',
        type: 'text',
        required: true,
        placeholder: 'e.g.  mysql_ai_1',
      },
      {
        name: 'rightPath',
        label: 'Right Data Path',
        type: 'text',
        placeholder: 'result',
        default: 'result',
      },
      {
        name: 'rightKey',
        label: 'Right Join Key',
        type: 'text',
        required: true,
        placeholder: 'e.g.  customer_id',
      },
      // ── Join type ─────────────────────────────────────────────────────────
      {
        name: 'joinType',
        label: 'Join Type',
        type: 'select',
        default: 'left',
        options: [
          { value: 'left', label: 'Left Join  (keep all left rows)' },
          { value: 'inner', label: 'Inner Join (only matching rows)' },
        ],
      },
      // ── Computed fields ───────────────────────────────────────────────────
      {
        name: 'computedFields',
        label: 'Computed Fields  (optional)',
        type: 'textarea',
        placeholder:
          `// One line per field:  fieldName = expression
// Use left.FIELD and right.FIELD to access joined row values

lead_score = Math.min(100, Math.round(right.total_revenue / 1000))
total_orders = right.total_orders
total_revenue = right.total_revenue
last_order_date = right.last_order_date`,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // AI ROUTER NODE - Natural language to MongoDB query + routing
  // ---------------------------------------------------------------------------
  ai_router: {
    type: 'ai_router',
    label: 'AI Router',
    icon: 'Bot',
    iconComponent: Bot,
    color: 'from-rose-500 to-pink-600',
    category: 'ai',
    description: 'Use AI to understand natural language and generate database queries or route workflows.',
    fields: [
      {
        name: 'prompt',
        label: 'Natural Language Query',
        type: 'textarea',
        required: true,
        placeholder: 'e.g., "Find all users in India above age 20 and get their emails"',
      },
      {
        name: 'task',
        label: 'AI Task',
        type: 'select',
        required: true,
        options: [
          { value: 'generate_mongo_query', label: 'Generate MongoDB Query' },
          { value: 'classify_intent', label: 'Classify Intent' },
          { value: 'extract_data', label: 'Extract Data' },
          { value: 'custom', label: 'Custom Prompt' },
          { value: 'generate_inbox_reply', label: 'Generate Inbox Reply (→ send_reply)' },
          { value: 'analyze_sentiment', label: 'Analyze Sentiment (→ update HR / CRM)' },
        ],
        default: 'generate_mongo_query',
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
          { value: 'human_review', label: 'Route to Human Review' },
          { value: 'default_path', label: 'Use Default Path' },
          { value: 'error', label: 'Fail with Error' },
        ],
        default: 'human_review',
      },
      {
        name: 'system_prompt',
        label: 'System Prompt (Optional)',
        type: 'textarea',
        placeholder: 'Custom instructions for the AI model...',
      },
      {
        name: 'context_collections',
        label: 'Available Collections',
        type: 'text',
        placeholder: 'users, orders, products (comma-separated)',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // MORGAN LEADS NODE - Dedicated AI Agent Node
  // ---------------------------------------------------------------------------
  morgan_leads: {
    type: 'morgan_leads',
    label: 'Morgan (Leads Agent)',
    icon: 'Phone',
    iconComponent: Phone,
    color: 'from-pink-500 to-rose-600',
    category: 'ai',
    description: 'Trigger a voice call with Morgan, the Lead Qualification & Nurturing Agent.',
    fields: [
      {
        name: 'customer_number',
        label: 'Customer Phone Number',
        type: 'text',
        required: true,
        placeholder: '+1234567890 or {{trigger.phone}}',
      },
      {
        name: 'phone_number_id',
        label: 'Vapi Phone Number ID (Optional)',
        type: 'text',
        placeholder: 'Overrides default Vapi phone number',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // FLYN FEEDBACK NODE - Dedicated AI Agent Node
  // ---------------------------------------------------------------------------
  flyn_feedback: {
    type: 'flyn_feedback',
    label: 'Flyn Feedback Agent',
    icon: 'MessageSquareStar',
    iconComponent: MessageSquare,
    color: 'from-amber-500 to-orange-600',
    category: 'ai',
    description: 'Trigger a voice call with the Flyn Website Feedback Agent to collect NPS & testimonials.',
    fields: [
      {
        name: 'customer_number',
        label: 'Customer Phone Number',
        type: 'text',
        required: true,
        placeholder: '+1234567890 or {{trigger.phone}}',
      },
      {
        name: 'phone_number_id',
        label: 'Vapi Phone Number ID (Optional)',
        type: 'text',
        placeholder: 'Overrides default Vapi phone number',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // HR VOICE AGENT NODE - Dedicated AI Agent Node
  // ---------------------------------------------------------------------------
  hr_voice_agent: {
    type: 'hr_voice_agent',
    label: 'HR Voice Agent',
    icon: 'Phone',
    iconComponent: Phone,
    color: 'from-yellow-400 to-yellow-600',
    category: 'ai',
    description: 'Trigger a voice call with the General Purpose HR Agent to handle PTO, benefits, payroll, and policies.',
    fields: [
      {
        name: 'customer_number',
        label: 'Employee Phone Number',
        type: 'text',
        required: true,
        placeholder: '+1234567890 or {{trigger.phone}}',
      },
      {
        name: 'phone_number_id',
        label: 'Vapi Phone Number ID (Optional)',
        type: 'text',
        placeholder: 'Overrides default Vapi phone number',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // FREELANCER VOICE AGENT NODE - Dedicated AI Agent Node
  // ---------------------------------------------------------------------------
  freelancer_voice_agent: {
    type: 'freelancer_voice_agent',
    label: 'Freelancer Voice Agent',
    icon: 'Phone',
    iconComponent: Phone,
    color: 'from-teal-400 to-teal-600',
    category: 'ai',
    description: 'Trigger a voice call with the Freelancer Management & Onboarding Agent.',
    fields: [
      {
        name: 'customer_number',
        label: 'Freelancer Phone Number',
        type: 'text',
        required: true,
        placeholder: '+1234567890 or {{trigger.phone}}',
      },
      {
        name: 'phone_number_id',
        label: 'Vapi Phone Number ID (Optional)',
        type: 'text',
        placeholder: 'Overrides default Vapi phone number',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHURCH VOICE AGENT NODE - Dedicated AI Agent Node
  // ---------------------------------------------------------------------------
  church_voice_agent: {
    type: 'church_voice_agent',
    label: 'Church Voice Agent',
    icon: 'Phone',
    iconComponent: Phone,
    color: 'from-pink-400 to-pink-600',
    category: 'ai',
    description: 'Trigger a voice call with the Church Onboarding & Member Support Agent.',
    fields: [
      {
        name: 'customer_number',
        label: 'Member Phone Number',
        type: 'text',
        required: true,
        placeholder: '+1234567890 or {{trigger.phone}}',
      },
      {
        name: 'phone_number_id',
        label: 'Vapi Phone Number ID (Optional)',
        type: 'text',
        placeholder: 'Overrides default Vapi phone number',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // VOICE AGENT NODE - Dynamic (user-created) AI Voice Agent
  // ---------------------------------------------------------------------------
  voice_agent: {
    type: 'voice_agent',
    label: 'Voice Agent',
    icon: 'Bot',
    iconComponent: Bot,
    color: 'from-indigo-500 to-purple-600',
    category: 'ai',
    description: 'Execute a custom voice agent created in the Agent Builder. Select a saved agent and trigger an outbound call.',
    fields: [
      {
        name: 'agent_id',
        label: 'Select Agent',
        type: 'select',
        required: true,
        options: [], // Populated dynamically from useAgentStore
        placeholder: 'Choose a saved agent…',
      },
      {
        name: 'customer_number',
        label: 'Customer Phone Number',
        type: 'text',
        required: true,
        placeholder: '+1234567890 or {{trigger.phone}}',
      },
      {
        name: 'phone_number_id',
        label: 'Vapi Phone Number ID (Optional)',
        type: 'text',
        placeholder: 'Overrides default Vapi phone number',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // SPLIT NODE - Fork into parallel branches
  // ---------------------------------------------------------------------------
  split: {
    type: 'split',
    label: 'Parallel Split',
    icon: 'SplitSquareHorizontal',
    iconComponent: SplitSquareHorizontal,
    color: 'from-violet-500 to-purple-500',
    category: 'logic',
    description: 'Fork execution into parallel branches',
    fields: [
      {
        name: 'description',
        label: 'Description',
        type: 'text',
        placeholder: 'Why split into parallel branches?',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // JOIN NODE - Wait for parallel branches to complete
  // ---------------------------------------------------------------------------
  join: {
    type: 'join',
    label: 'Parallel Join',
    icon: 'GitMerge',
    iconComponent: GitMerge,
    color: 'from-violet-500 to-purple-500',
    category: 'logic',
    description: 'Wait for parallel branches to complete',
    fields: [
      {
        name: 'strategy',
        label: 'Merge Strategy',
        type: 'select',
        required: true,
        default: 'all',
        options: [
          { value: 'all', label: 'Wait for All Branches' },
          { value: 'first', label: 'Continue on First Branch' },
          { value: 'any', label: 'Continue on N Branches' },
        ],
      },
      {
        name: 'required_branches',
        label: 'Expected Branches',
        type: 'number',
        default: 2,
        min: 1,
        max: 20,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // END NODE - Explicit workflow termination
  // ---------------------------------------------------------------------------
  end: {
    type: 'end',
    label: 'End',
    icon: 'StopCircle',
    iconComponent: StopCircle,
    color: 'from-red-500 to-rose-500',
    category: 'logic',
    description: 'Explicit workflow termination point',
    fields: [
      {
        name: 'output_mapping',
        label: 'Output Mapping (JSON)',
        type: 'textarea',
        placeholder: '{"finalResult": "action-1.result", "status": "trigger.data.status"}',
      },
      {
        name: 'include_all_outputs',
        label: 'Include All Node Outputs',
        type: 'toggle',
        default: true,
      },
    ],
  },

  // ========================================================================
  // PLUGIN NODES
  // ========================================================================

  crm: {
    type: 'crm',
    label: 'CRM Action',
    icon: 'Users',
    iconComponent: Users,
    color: 'from-emerald-500 to-teal-500',
    category: 'plugins',
    description: 'Perform CRM operations: create contacts, update deals, log activities',
    fields: [
      {
        name: 'operation',
        label: 'Operation',
        type: 'select',
        required: true,
        options: [
          { value: 'create_contact', label: 'Create Contact' },
          { value: 'update_contact', label: 'Update Contact' },
          { value: 'get_contacts', label: 'Get Contacts' },
          { value: 'create_deal', label: 'Create Deal' },
          { value: 'update_deal_stage', label: 'Update Deal Stage' },
          { value: 'log_activity', label: 'Log Activity' },
        ],
        default: 'create_contact',
      },
      {
        // dynamic_group: switches input fields based on the selected operation
        name: 'op_fields',
        label: 'Operation Fields',
        type: 'dynamic_group',
        watchField: 'operation',
        conditionalFields: {
          create_contact: [
            { name: 'name', label: 'Name', type: 'text', required: true, placeholder: '{{mongodb_0.result.name}} or {{trigger.data.name}}' },
            { name: 'email', label: 'Email', type: 'text', placeholder: '{{mongodb_0.result.email}}' },
            { name: 'phone', label: 'Phone', type: 'text', placeholder: '{{mongodb_0.result.phone}}' },
            { name: 'company', label: 'Company', type: 'text', placeholder: '{{mongodb_0.result.company}}' },
            {
              name: 'status', label: 'Status', type: 'select', default: 'lead',
              options: [
                { value: 'lead', label: 'Lead' },
                { value: 'qualified', label: 'Qualified' },
                { value: 'customer', label: 'Customer' },
                { value: 'inactive', label: 'Inactive' },
              ],
            },
            { name: 'source', label: 'Source', type: 'text', placeholder: '{{mongodb_0.result.source}} or Website' },
            { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Any additional notes...' },
          ],
          update_contact: [
            { name: 'contactId', label: 'Contact ID', type: 'text', required: true, placeholder: '{{crm_0.contact._id}}' },
            { name: 'name', label: 'Name', type: 'text', placeholder: 'Updated name' },
            { name: 'email', label: 'Email', type: 'text', placeholder: 'Updated email' },
            { name: 'phone', label: 'Phone', type: 'text', placeholder: 'Updated phone' },
            { name: 'company', label: 'Company', type: 'text', placeholder: 'Updated company' },
            {
              name: 'status', label: 'Status', type: 'select',
              options: [
                { value: 'lead', label: 'Lead' },
                { value: 'qualified', label: 'Qualified' },
                { value: 'customer', label: 'Customer' },
                { value: 'inactive', label: 'Inactive' },
              ],
            },
            { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Updated notes...' },
          ],
          get_contacts: [
            { name: 'search', label: 'Search', type: 'text', placeholder: 'Search by name or email' },
            {
              name: 'status', label: 'Filter by Status', type: 'select', default: 'all',
              options: [
                { value: 'all', label: 'All' },
                { value: 'lead', label: 'Lead' },
                { value: 'qualified', label: 'Qualified' },
                { value: 'customer', label: 'Customer' },
                { value: 'inactive', label: 'Inactive' },
              ],
            },
            { name: 'limit', label: 'Limit', type: 'number', default: 20, min: 1, max: 100 },
          ],
          create_deal: [
            { name: 'title', label: 'Deal Title', type: 'text', required: true, placeholder: '{{mongodb_0.result.company}} - New Deal' },
            { name: 'value', label: 'Deal Value ($)', type: 'text', placeholder: '{{mongodb_0.result.deal_value}} or 5000' },
            {
              name: 'stage', label: 'Stage', type: 'select', default: 'new',
              options: [
                { value: 'new', label: 'New' },
                { value: 'qualified', label: 'Qualified' },
                { value: 'proposal', label: 'Proposal' },
                { value: 'negotiation', label: 'Negotiation' },
                { value: 'won', label: 'Won' },
                { value: 'lost', label: 'Lost' },
              ],
            },
            { name: 'contactId', label: 'Contact ID', type: 'text', placeholder: '{{crm_0.contact._id}}' },
            { name: 'probability', label: 'Probability (%)', type: 'number', min: 0, max: 100 },
            { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Deal notes...' },
          ],
          update_deal_stage: [
            { name: 'dealId', label: 'Deal ID', type: 'text', required: true, placeholder: '{{crm_0.deal._id}}' },
            {
              name: 'stage', label: 'New Stage', type: 'select', required: true,
              options: [
                { value: 'new', label: 'New' },
                { value: 'qualified', label: 'Qualified' },
                { value: 'proposal', label: 'Proposal' },
                { value: 'negotiation', label: 'Negotiation' },
                { value: 'won', label: 'Won' },
                { value: 'lost', label: 'Lost' },
              ],
            },
          ],
          log_activity: [
            {
              name: 'type', label: 'Activity Type', type: 'select', required: true, default: 'call',
              options: [
                { value: 'call', label: 'Call' },
                { value: 'email', label: 'Email' },
                { value: 'meeting', label: 'Meeting' },
                { value: 'note', label: 'Note' },
                { value: 'task', label: 'Task' },
              ],
            },
            { name: 'description', label: 'Description', type: 'textarea', placeholder: 'What happened? e.g. Initial outreach call' },
            { name: 'actor', label: 'Actor', type: 'text', placeholder: 'AI Workflow', default: 'AI Workflow' },
            { name: 'contactId', label: 'Contact ID', type: 'text', placeholder: '{{crm_0.contact._id}}' },
          ],
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // VAPI VOICE CALL NODE - AI Voice calls via Vapi
  // ---------------------------------------------------------------------------
  vapi: {
    type: 'vapi',
    label: 'Vapi Voice Call',
    icon: 'Phone',
    iconComponent: Phone,
    color: 'from-purple-600 to-indigo-700',
    category: 'actions',
    description: 'Make outbound voice calls, create voice assistants, and manage calls using Vapi AI',
    fields: [
      {
        name: 'vapi_action',
        label: 'Vapi Action',
        type: 'select',
        required: true,
        options: [
          { value: 'create_call', label: 'Create Outbound Call' },
          { value: 'create_assistant', label: 'Create Voice Assistant' },
          { value: 'list_calls', label: 'List Recent Calls' },
        ],
      },
      {
        name: 'call_config',
        label: 'Call Configuration',
        type: 'dynamic_group',
        watchField: 'vapi_action',
        conditionalFields: {
          create_call: [
            {
              name: 'phone_number_id',
              label: 'Phone Number ID',
              type: 'text',
              required: true,
              placeholder: 'Your Vapi phone number ID',
            },
            {
              name: 'customer_number',
              label: 'Customer Phone Number',
              type: 'text',
              required: true,
              placeholder: '+1234567890 or {{trigger.phone}}',
            },
            {
              name: 'assistant_id',
              label: 'Assistant ID',
              type: 'text',
              required: true,
              placeholder: 'Your Vapi assistant ID',
            },
          ],
          create_assistant: [
            {
              name: 'assistant_name',
              label: 'Assistant Name',
              type: 'text',
              required: true,
              placeholder: 'e.g., Sales Assistant',
            },
            {
              name: 'first_message',
              label: 'First Message',
              type: 'textarea',
              required: true,
              placeholder: 'Hi! How can I help you today?',
            },
            {
              name: 'system_prompt',
              label: 'System Prompt',
              type: 'textarea',
              placeholder: 'You are a friendly sales representative...',
            },
            {
              name: 'model_provider',
              label: 'Model Provider',
              type: 'select',
              options: [
                { value: 'openai', label: 'OpenAI' },
                { value: 'anthropic', label: 'Anthropic' },
                { value: 'google', label: 'Google (Gemini)' },
              ],
              default: 'openai',
            },
            {
              name: 'model_name',
              label: 'Model',
              type: 'select',
              options: [
                { value: 'gpt-4o', label: 'GPT-4o' },
                { value: 'gpt-4o-mini', label: 'GPT-4o Mini' },
                { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
              ],
              default: 'gpt-4o',
            },
            {
              name: 'voice_provider',
              label: 'Voice Provider',
              type: 'select',
              options: [
                { value: '11labs', label: 'ElevenLabs' },
                { value: 'deepgram', label: 'Deepgram' },
                { value: 'playht', label: 'PlayHT' },
              ],
              default: '11labs',
            },
            {
              name: 'voice_id',
              label: 'Voice ID',
              type: 'text',
              placeholder: '21m00Tcm4TlvDq8ikWAM',
            },
          ],
          list_calls: [
            {
              name: 'limit',
              label: 'Max Results',
              type: 'number',
              min: 1,
              max: 100,
              default: 10,
            },
          ],
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // WEBRTC VOICE NODE — Real-time audio via WebRTC + AWS Lambda
  // ---------------------------------------------------------------------------
  webrtc: {
    type: 'webrtc',
    label: 'WebRTC Voice',
    icon: 'Radio',
    iconComponent: Radio,
    color: 'from-sky-500 to-cyan-500',
    category: 'plugins',
    description: 'Stream audio via WebRTC and process through AWS Lambda for AI voice interactions',
    fields: [
      {
        name: 'webrtc_action',
        label: 'Action',
        type: 'select',
        required: true,
        options: [
          { value: 'start_session', label: 'Start Voice Session' },
          { value: 'end_session', label: 'End Voice Session' },
          { value: 'get_status', label: 'Get Session Status' },
          { value: 'process_audio', label: 'Process Audio Chunk' },
        ],
      },
      {
        name: 'session_fields',
        label: 'Session Configuration',
        type: 'dynamic_group',
        watchField: 'webrtc_action',
        conditionalFields: {
          end_session: [
            {
              name: 'session_id',
              label: 'Session ID',
              type: 'text',
              required: true,
              placeholder: '{{webrtc_start.result.sessionId}}',
            },
          ],
          get_status: [
            {
              name: 'session_id',
              label: 'Session ID',
              type: 'text',
              required: true,
              placeholder: '{{webrtc_start.result.sessionId}}',
            },
          ],
          process_audio: [
            {
              name: 'session_id',
              label: 'Session ID',
              type: 'text',
              required: true,
              placeholder: '{{webrtc_start.result.sessionId}}',
            },
            {
              name: 'audio_data',
              label: 'Audio Data (Base64)',
              type: 'textarea',
              required: true,
              placeholder: 'Base64-encoded audio data',
            },
          ],
        },
      },
      {
        name: 'lambda_config',
        label: 'Lambda Configuration',
        type: 'section',
        fields: [
          {
            name: 'lambda_function',
            label: 'Lambda Function Name',
            type: 'text',
            placeholder: 'flyn-audio-processor (uses .env default if empty)',
          },
          {
            name: 'aws_region',
            label: 'AWS Region',
            type: 'text',
            placeholder: 'us-east-1 (uses .env default if empty)',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // HR NODE — Human Resources management
  // ---------------------------------------------------------------------------
  hr: {
    type: 'hr',
    label: 'HR Action',
    icon: 'Briefcase',
    iconComponent: Briefcase,
    color: 'from-amber-500 to-orange-600',
    category: 'plugins',
    description: 'HR operations: employee records, leave requests, attendance, and CRM sync',
    fields: [
      {
        name: 'operation',
        label: 'Operation',
        type: 'select',
        required: true,
        options: [
          { value: 'create_employee', label: 'Create Employee' },
          { value: 'update_employee', label: 'Update Employee' },
          { value: 'get_employees', label: 'Get Employees' },
          { value: 'get_employee', label: 'Get Single Employee' },
          { value: 'create_leave_request', label: 'Create Leave Request' },
          { value: 'log_attendance', label: 'Log Attendance' },
          { value: 'sync_to_crm', label: 'Sync to CRM' },
        ],
        default: 'create_employee',
      },
      {
        name: 'op_fields',
        label: 'Operation Fields',
        type: 'dynamic_group',
        watchField: 'operation',
        conditionalFields: {
          create_employee: [
            { name: 'name', label: 'Full Name', type: 'text', required: true, placeholder: '{{trigger.data.name}}' },
            { name: 'email', label: 'Email', type: 'text', required: true, placeholder: '{{trigger.data.email}}' },
            { name: 'phone', label: 'Phone', type: 'text', placeholder: '+1234567890' },
            {
              name: 'department', label: 'Department', type: 'select', default: 'general',
              options: [
                { value: 'general', label: 'General' },
                { value: 'engineering', label: 'Engineering' },
                { value: 'sales', label: 'Sales' },
                { value: 'marketing', label: 'Marketing' },
                { value: 'hr', label: 'Human Resources' },
                { value: 'finance', label: 'Finance' },
                { value: 'operations', label: 'Operations' },
              ],
            },
            { name: 'position', label: 'Position / Title', type: 'text', placeholder: 'e.g., Software Engineer' },
            { name: 'start_date', label: 'Start Date', type: 'text', placeholder: 'YYYY-MM-DD' },
            { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Additional notes...' },
          ],
          get_employee: [
            { name: 'entityId', label: 'Employee ID', type: 'text', required: true, placeholder: 'e.g., emp_001 or {{upstream.id}}' },
          ],
          update_employee: [
            { name: 'employeeId', label: 'Employee ID', type: 'text', required: true, placeholder: '{{hr_0.employee._id}}' },
            { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Updated name' },
            { name: 'email', label: 'Email', type: 'text', placeholder: 'Updated email' },
            { name: 'phone', label: 'Phone', type: 'text', placeholder: 'Updated phone' },
            {
              name: 'department', label: 'Department', type: 'select',
              options: [
                { value: 'general', label: 'General' },
                { value: 'engineering', label: 'Engineering' },
                { value: 'sales', label: 'Sales' },
                { value: 'marketing', label: 'Marketing' },
                { value: 'hr', label: 'Human Resources' },
                { value: 'finance', label: 'Finance' },
                { value: 'operations', label: 'Operations' },
              ],
            },
            { name: 'position', label: 'Position / Title', type: 'text', placeholder: 'Updated position' },
            {
              name: 'status', label: 'Status', type: 'select',
              options: [
                { value: 'active', label: 'Active' },
                { value: 'on_leave', label: 'On Leave' },
                { value: 'terminated', label: 'Terminated' },
              ],
            },
          ],
          get_employees: [
            { name: 'search', label: 'Search', type: 'text', placeholder: 'Search by name or email' },
            {
              name: 'department', label: 'Filter by Department', type: 'select', default: 'all',
              options: [
                { value: 'all', label: 'All' },
                { value: 'engineering', label: 'Engineering' },
                { value: 'sales', label: 'Sales' },
                { value: 'marketing', label: 'Marketing' },
                { value: 'hr', label: 'Human Resources' },
                { value: 'finance', label: 'Finance' },
                { value: 'operations', label: 'Operations' },
              ],
            },
            { name: 'limit', label: 'Limit', type: 'number', default: 20, min: 1, max: 100 },
          ],
          create_leave_request: [
            { name: 'employeeId', label: 'Employee ID', type: 'text', required: true, placeholder: '{{hr_0.employee._id}}' },
            {
              name: 'leave_type', label: 'Leave Type', type: 'select', required: true, default: 'vacation',
              options: [
                { value: 'vacation', label: 'Vacation' },
                { value: 'sick', label: 'Sick Leave' },
                { value: 'personal', label: 'Personal' },
                { value: 'maternity', label: 'Maternity/Paternity' },
              ],
            },
            { name: 'start_date', label: 'Start Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
            { name: 'end_date', label: 'End Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
            { name: 'reason', label: 'Reason', type: 'textarea', placeholder: 'Reason for leave...' },
          ],
          log_attendance: [
            { name: 'employeeId', label: 'Employee ID', type: 'text', required: true, placeholder: '{{hr_0.employee._id}}' },
            {
              name: 'type', label: 'Type', type: 'select', required: true, default: 'check_in',
              options: [
                { value: 'check_in', label: 'Check In' },
                { value: 'check_out', label: 'Check Out' },
              ],
            },
            { name: 'notes', label: 'Notes', type: 'text', placeholder: 'Optional notes' },
          ],
          sync_to_crm: [
            { name: 'employeeId', label: 'Employee ID', type: 'text', required: true, placeholder: '{{hr_0.employee._id}}' },
            {
              name: 'crm_status', label: 'CRM Contact Status', type: 'select', default: 'customer',
              options: [
                { value: 'lead', label: 'Lead' },
                { value: 'qualified', label: 'Qualified' },
                { value: 'customer', label: 'Customer' },
              ],
            },
            { name: 'notes', label: 'CRM Notes', type: 'textarea', placeholder: 'Notes to attach to CRM contact...' },
          ],
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHURCH NODE — Church management
  // ---------------------------------------------------------------------------
  church: {
    type: 'church',
    label: 'Church Action',
    icon: 'Heart',
    iconComponent: Heart,
    color: 'from-pink-500 to-rose-600',
    category: 'plugins',
    description: 'Church operations: members, donations, events, groups, and CRM sync',
    fields: [
      {
        name: 'operation',
        label: 'Operation',
        type: 'select',
        required: true,
        options: [
          { value: 'add_member', label: 'Add Member' },
          { value: 'update_member', label: 'Update Member' },
          { value: 'get_members', label: 'Get Members' },
          { value: 'record_donation', label: 'Record Donation' },
          { value: 'create_event', label: 'Create Event' },
          { value: 'sync_to_crm', label: 'Sync to CRM' },
        ],
        default: 'add_member',
      },
      {
        name: 'op_fields',
        label: 'Operation Fields',
        type: 'dynamic_group',
        watchField: 'operation',
        conditionalFields: {
          add_member: [
            { name: 'name', label: 'Full Name', type: 'text', required: true, placeholder: '{{trigger.data.name}}' },
            { name: 'email', label: 'Email', type: 'text', placeholder: '{{trigger.data.email}}' },
            { name: 'phone', label: 'Phone', type: 'text', placeholder: '+1234567890' },
            { name: 'family_id', label: 'Family ID', type: 'text', placeholder: 'Optional family group ID' },
            {
              name: 'membership_type', label: 'Membership Type', type: 'select', default: 'member',
              options: [
                { value: 'visitor', label: 'Visitor' },
                { value: 'member', label: 'Member' },
                { value: 'leader', label: 'Leader' },
                { value: 'pastor', label: 'Pastor' },
              ],
            },
            { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Additional notes...' },
          ],
          update_member: [
            { name: 'memberId', label: 'Member ID', type: 'text', required: true, placeholder: '{{church_0.member._id}}' },
            { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Updated name' },
            { name: 'email', label: 'Email', type: 'text', placeholder: 'Updated email' },
            { name: 'phone', label: 'Phone', type: 'text', placeholder: 'Updated phone' },
            {
              name: 'membership_type', label: 'Membership Type', type: 'select',
              options: [
                { value: 'visitor', label: 'Visitor' },
                { value: 'member', label: 'Member' },
                { value: 'leader', label: 'Leader' },
                { value: 'pastor', label: 'Pastor' },
              ],
            },
            {
              name: 'status', label: 'Status', type: 'select',
              options: [
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ],
            },
          ],
          get_members: [
            { name: 'search', label: 'Search', type: 'text', placeholder: 'Search by name or email' },
            {
              name: 'membership_type', label: 'Filter by Type', type: 'select', default: 'all',
              options: [
                { value: 'all', label: 'All' },
                { value: 'visitor', label: 'Visitor' },
                { value: 'member', label: 'Member' },
                { value: 'leader', label: 'Leader' },
                { value: 'pastor', label: 'Pastor' },
              ],
            },
            { name: 'limit', label: 'Limit', type: 'number', default: 20, min: 1, max: 100 },
          ],
          record_donation: [
            { name: 'memberId', label: 'Member ID', type: 'text', required: true, placeholder: '{{church_0.member._id}}' },
            { name: 'amount', label: 'Amount ($)', type: 'text', required: true, placeholder: '100.00' },
            {
              name: 'donation_type', label: 'Donation Type', type: 'select', default: 'tithe',
              options: [
                { value: 'tithe', label: 'Tithe' },
                { value: 'offering', label: 'Offering' },
                { value: 'building_fund', label: 'Building Fund' },
                { value: 'missions', label: 'Missions' },
                { value: 'other', label: 'Other' },
              ],
            },
            { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Donation notes...' },
          ],
          create_event: [
            { name: 'title', label: 'Event Title', type: 'text', required: true, placeholder: 'Sunday Service' },
            { name: 'date', label: 'Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
            { name: 'time', label: 'Time', type: 'text', placeholder: 'HH:MM' },
            { name: 'location', label: 'Location', type: 'text', placeholder: 'Main Hall' },
            {
              name: 'event_type', label: 'Event Type', type: 'select', default: 'service',
              options: [
                { value: 'service', label: 'Service' },
                { value: 'small_group', label: 'Small Group' },
                { value: 'outreach', label: 'Outreach' },
                { value: 'conference', label: 'Conference' },
                { value: 'youth', label: 'Youth Event' },
              ],
            },
            { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Event details...' },
          ],
          sync_to_crm: [
            { name: 'memberId', label: 'Member ID', type: 'text', required: true, placeholder: '{{church_0.member._id}}' },
            {
              name: 'crm_status', label: 'CRM Contact Status', type: 'select', default: 'customer',
              options: [
                { value: 'lead', label: 'Lead' },
                { value: 'qualified', label: 'Qualified' },
                { value: 'customer', label: 'Customer' },
              ],
            },
            { name: 'notes', label: 'CRM Notes', type: 'textarea', placeholder: 'Notes to attach to CRM contact...' },
          ],
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // FREELANCER NODE — Freelance business management
  // ---------------------------------------------------------------------------
  freelancer: {
    type: 'freelancer',
    label: 'Freelancer Action',
    icon: 'Wrench',
    iconComponent: Wrench,
    color: 'from-teal-500 to-cyan-600',
    category: 'plugins',
    description: 'Freelancer operations: projects, time tracking, invoicing, and CRM sync',
    fields: [
      {
        name: 'operation',
        label: 'Operation',
        type: 'select',
        required: true,
        options: [
          { value: 'create_project', label: 'Create Project' },
          { value: 'update_project', label: 'Update Project' },
          { value: 'get_projects', label: 'Get Projects' },
          { value: 'log_time', label: 'Log Time Entry' },
          { value: 'create_invoice', label: 'Create Invoice' },
          { value: 'sync_to_crm', label: 'Sync to CRM' },
        ],
        default: 'create_project',
      },
      {
        name: 'op_fields',
        label: 'Operation Fields',
        type: 'dynamic_group',
        watchField: 'operation',
        conditionalFields: {
          create_project: [
            { name: 'title', label: 'Project Title', type: 'text', required: true, placeholder: 'Website Redesign' },
            { name: 'client_name', label: 'Client Name', type: 'text', required: true, placeholder: '{{trigger.data.client}}' },
            { name: 'client_email', label: 'Client Email', type: 'text', placeholder: '{{trigger.data.email}}' },
            { name: 'budget', label: 'Budget ($)', type: 'text', placeholder: '5000' },
            { name: 'deadline', label: 'Deadline', type: 'text', placeholder: 'YYYY-MM-DD' },
            {
              name: 'status', label: 'Status', type: 'select', default: 'active',
              options: [
                { value: 'draft', label: 'Draft' },
                { value: 'active', label: 'Active' },
                { value: 'paused', label: 'Paused' },
                { value: 'completed', label: 'Completed' },
              ],
            },
            { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Project details...' },
          ],
          update_project: [
            { name: 'projectId', label: 'Project ID', type: 'text', required: true, placeholder: '{{freelancer_0.project._id}}' },
            { name: 'title', label: 'Title', type: 'text', placeholder: 'Updated title' },
            { name: 'budget', label: 'Budget ($)', type: 'text', placeholder: 'Updated budget' },
            { name: 'deadline', label: 'Deadline', type: 'text', placeholder: 'YYYY-MM-DD' },
            {
              name: 'status', label: 'Status', type: 'select',
              options: [
                { value: 'draft', label: 'Draft' },
                { value: 'active', label: 'Active' },
                { value: 'paused', label: 'Paused' },
                { value: 'completed', label: 'Completed' },
              ],
            },
            { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Update notes...' },
          ],
          get_projects: [
            { name: 'search', label: 'Search', type: 'text', placeholder: 'Search by title or client' },
            {
              name: 'status', label: 'Filter by Status', type: 'select', default: 'all',
              options: [
                { value: 'all', label: 'All' },
                { value: 'draft', label: 'Draft' },
                { value: 'active', label: 'Active' },
                { value: 'paused', label: 'Paused' },
                { value: 'completed', label: 'Completed' },
              ],
            },
            { name: 'limit', label: 'Limit', type: 'number', default: 20, min: 1, max: 100 },
          ],
          log_time: [
            { name: 'projectId', label: 'Project ID', type: 'text', required: true, placeholder: '{{freelancer_0.project._id}}' },
            { name: 'hours', label: 'Hours', type: 'number', required: true, min: 0.25, max: 24, default: 1 },
            { name: 'description', label: 'Work Description', type: 'textarea', required: true, placeholder: 'What did you work on?' },
            { name: 'date', label: 'Date', type: 'text', placeholder: 'YYYY-MM-DD (defaults to today)' },
            { name: 'billable', label: 'Billable', type: 'toggle', default: true },
          ],
          create_invoice: [
            { name: 'projectId', label: 'Project ID', type: 'text', required: true, placeholder: '{{freelancer_0.project._id}}' },
            { name: 'amount', label: 'Amount ($)', type: 'text', required: true, placeholder: '1500.00' },
            { name: 'due_date', label: 'Due Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
            { name: 'description', label: 'Invoice Description', type: 'textarea', placeholder: 'Services rendered...' },
            {
              name: 'status', label: 'Status', type: 'select', default: 'draft',
              options: [
                { value: 'draft', label: 'Draft' },
                { value: 'sent', label: 'Sent' },
                { value: 'paid', label: 'Paid' },
                { value: 'overdue', label: 'Overdue' },
              ],
            },
          ],
          sync_to_crm: [
            { name: 'projectId', label: 'Project ID', type: 'text', required: true, placeholder: '{{freelancer_0.project._id}}' },
            {
              name: 'crm_status', label: 'CRM Contact Status', type: 'select', default: 'customer',
              options: [
                { value: 'lead', label: 'Lead' },
                { value: 'qualified', label: 'Qualified' },
                { value: 'customer', label: 'Customer' },
              ],
            },
            { name: 'create_deal', label: 'Also Create CRM Deal', type: 'toggle', default: true },
            { name: 'notes', label: 'CRM Notes', type: 'textarea', placeholder: 'Notes to attach to CRM contact...' },
          ],
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // COACHES NODE — Coaching and mentoring platform
  // ---------------------------------------------------------------------------
  coaches: {
    type: 'coaches',
    label: 'Coaches Action',
    icon: 'GraduationCap',
    iconComponent: GraduationCap,
    color: 'from-violet-500 to-purple-600',
    category: 'plugins',
    description: 'Coaching operations: clients, sessions, progress tracking, and CRM sync',
    fields: [
      {
        name: 'operation',
        label: 'Operation',
        type: 'select',
        required: true,
        options: [
          { value: 'add_client', label: 'Add Client' },
          { value: 'update_client', label: 'Update Client' },
          { value: 'get_clients', label: 'Get Clients' },
          { value: 'create_session', label: 'Create Session' },
          { value: 'log_progress', label: 'Log Progress' },
          { value: 'sync_to_crm', label: 'Sync to CRM' },
        ],
        default: 'add_client',
      },
      {
        name: 'op_fields',
        label: 'Operation Fields',
        type: 'dynamic_group',
        watchField: 'operation',
        conditionalFields: {
          add_client: [
            { name: 'name', label: 'Full Name', type: 'text', required: true, placeholder: '{{trigger.data.name}}' },
            { name: 'email', label: 'Email', type: 'text', required: true, placeholder: '{{trigger.data.email}}' },
            { name: 'phone', label: 'Phone', type: 'text', placeholder: '+1234567890' },
            {
              name: 'program', label: 'Coaching Program', type: 'select', default: 'individual',
              options: [
                { value: 'individual', label: 'Individual Coaching' },
                { value: 'group', label: 'Group Coaching' },
                { value: 'executive', label: 'Executive Coaching' },
                { value: 'career', label: 'Career Coaching' },
                { value: 'life', label: 'Life Coaching' },
              ],
            },
            { name: 'goals', label: 'Goals', type: 'textarea', placeholder: 'Client goals and objectives...' },
            { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Additional notes...' },
          ],
          update_client: [
            { name: 'clientId', label: 'Client ID', type: 'text', required: true, placeholder: '{{coaches_0.client._id}}' },
            { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Updated name' },
            { name: 'email', label: 'Email', type: 'text', placeholder: 'Updated email' },
            { name: 'phone', label: 'Phone', type: 'text', placeholder: 'Updated phone' },
            {
              name: 'program', label: 'Coaching Program', type: 'select',
              options: [
                { value: 'individual', label: 'Individual Coaching' },
                { value: 'group', label: 'Group Coaching' },
                { value: 'executive', label: 'Executive Coaching' },
                { value: 'career', label: 'Career Coaching' },
                { value: 'life', label: 'Life Coaching' },
              ],
            },
            {
              name: 'status', label: 'Status', type: 'select',
              options: [
                { value: 'active', label: 'Active' },
                { value: 'paused', label: 'Paused' },
                { value: 'completed', label: 'Completed' },
                { value: 'inactive', label: 'Inactive' },
              ],
            },
          ],
          get_clients: [
            { name: 'search', label: 'Search', type: 'text', placeholder: 'Search by name or email' },
            {
              name: 'program', label: 'Filter by Program', type: 'select', default: 'all',
              options: [
                { value: 'all', label: 'All' },
                { value: 'individual', label: 'Individual Coaching' },
                { value: 'group', label: 'Group Coaching' },
                { value: 'executive', label: 'Executive Coaching' },
                { value: 'career', label: 'Career Coaching' },
                { value: 'life', label: 'Life Coaching' },
              ],
            },
            { name: 'limit', label: 'Limit', type: 'number', default: 20, min: 1, max: 100 },
          ],
          create_session: [
            { name: 'clientId', label: 'Client ID', type: 'text', required: true, placeholder: '{{coaches_0.client._id}}' },
            { name: 'date', label: 'Session Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
            { name: 'time', label: 'Session Time', type: 'text', placeholder: 'HH:MM' },
            { name: 'duration', label: 'Duration (minutes)', type: 'number', default: 60, min: 15, max: 240 },
            {
              name: 'session_type', label: 'Session Type', type: 'select', default: 'one_on_one',
              options: [
                { value: 'one_on_one', label: 'One-on-One' },
                { value: 'group', label: 'Group Session' },
                { value: 'assessment', label: 'Assessment' },
                { value: 'follow_up', label: 'Follow-Up' },
              ],
            },
            { name: 'agenda', label: 'Agenda', type: 'textarea', placeholder: 'Session agenda and topics...' },
          ],
          log_progress: [
            { name: 'clientId', label: 'Client ID', type: 'text', required: true, placeholder: '{{coaches_0.client._id}}' },
            { name: 'milestone', label: 'Milestone', type: 'text', required: true, placeholder: 'e.g., Completed Module 3' },
            { name: 'rating', label: 'Progress Rating (1-10)', type: 'number', min: 1, max: 10, default: 5 },
            { name: 'notes', label: 'Progress Notes', type: 'textarea', placeholder: 'Detailed progress notes...' },
          ],
          sync_to_crm: [
            { name: 'clientId', label: 'Client ID', type: 'text', required: true, placeholder: '{{coaches_0.client._id}}' },
            {
              name: 'crm_status', label: 'CRM Contact Status', type: 'select', default: 'customer',
              options: [
                { value: 'lead', label: 'Lead' },
                { value: 'qualified', label: 'Qualified' },
                { value: 'customer', label: 'Customer' },
              ],
            },
            { name: 'notes', label: 'CRM Notes', type: 'textarea', placeholder: 'Notes to attach to CRM contact...' },
          ],
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // INBOX TRIGGER NODE — Unified Inbox message trigger
  // ---------------------------------------------------------------------------
  inbox_trigger: {
    type: 'inbox_trigger',
    label: 'Inbox Trigger',
    icon: 'Inbox',
    iconComponent: Inbox,
    color: 'from-sky-500 to-cyan-600',
    category: 'triggers',
    description: 'Triggers when a message arrives in the unified inbox (email, WhatsApp, webchat). Outputs conversationId, contact, and full message thread for downstream nodes.',
    fields: [
      {
        name: 'conversationId',
        label: 'Conversation ID (optional)',
        type: 'text',
        placeholder: 'Leave blank to auto-pick latest matching conversation',
      },
      {
        name: 'inboxId',
        label: 'Inbox ID (optional)',
        type: 'text',
        placeholder: 'Filter by a specific inbox (leave blank = all)',
      },
      {
        name: 'filterStatus',
        label: 'Filter by Status',
        type: 'select',
        options: [
          { value: 'open', label: 'Open' },
          { value: 'pending', label: 'Pending' },
          { value: 'resolved', label: 'Resolved' },
          { value: 'snoozed', label: 'Snoozed' },
          { value: 'all', label: 'All Statuses' },
        ],
        default: 'open',
      },
      {
        name: 'channelType',
        label: 'Channel Type',
        type: 'select',
        options: [
          { value: 'all', label: 'All Channels' },
          { value: 'email', label: 'Email' },
          { value: 'whatsapp', label: 'WhatsApp' },
          { value: 'webchat', label: 'Web Chat' },
          { value: 'telegram', label: 'Telegram' },
          { value: 'instagram', label: 'Instagram' },
        ],
        default: 'all',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHANNEL NODES — Full channel-native outbound messaging
  // Each node exposes the complete feature set of its channel:
  //   WhatsApp  → WA Business API templates, interactive buttons/lists, broadcast
  //   Email     → Single / bulk / BCC, HTML body, CRM list targeting
  //   SMS       → Single / broadcast, sender ID, opt-out handling
  //   Telegram  → Inline keyboards, broadcast, Markdown/HTML
  //   Instagram → DM, quick replies, generic card templates
  // ---------------------------------------------------------------------------

  send_whatsapp: {
    type: 'send_whatsapp',
    label: 'Send WhatsApp',
    icon: 'MessageCircle',
    iconComponent: MessageCircle,
    color: 'from-green-500 to-emerald-600',
    category: 'actions',
    description: 'Full WhatsApp Business API node — send approved template messages, interactive buttons/lists, or broadcast to a CRM segment.',
    fields: [
      // ── Message type ──────────────────────────────────────────────────────
      {
        name: 'message_type',
        label: 'Message Type',
        type: 'select',
        required: true,
        default: 'wa_template',
        options: [
          { value: 'wa_template', label: 'WA Business Template (pre-approved)' },
          { value: 'interactive_buttons', label: 'Interactive — Reply Buttons' },
          { value: 'interactive_list', label: 'Interactive — List Menu' },
          { value: 'broadcast', label: 'Broadcast to CRM Segment' },
          { value: 'plain_text', label: 'Plain Text (within 24h window)' },
        ],
      },

      // ── Audience (single vs broadcast) ────────────────────────────────────
      {
        name: 'audience',
        label: 'Audience',
        type: 'dynamic_group',
        watchField: 'message_type',
        conditionalFields: {
          wa_template: [
            { name: 'to', label: 'Recipient Phone', type: 'text', required: true, placeholder: '{{contact.phone}} or +1234567890' },
          ],
          interactive_buttons: [
            { name: 'to', label: 'Recipient Phone', type: 'text', required: true, placeholder: '{{contact.phone}}' },
          ],
          interactive_list: [
            { name: 'to', label: 'Recipient Phone', type: 'text', required: true, placeholder: '{{contact.phone}}' },
          ],
          plain_text: [
            { name: 'to', label: 'Recipient Phone', type: 'text', required: true, placeholder: '{{contact.phone}}' },
          ],
          broadcast: [
            {
              name: 'audience_source',
              label: 'Audience Source',
              type: 'select',
              required: true,
              default: 'crm_segment',
              options: [
                { value: 'crm_segment', label: 'CRM Segment / Filter' },
                { value: 'crm_all', label: 'All CRM Contacts' },
                { value: 'manual_list', label: 'Manual Phone List' },
              ],
            },
            { name: 'crm_filter', label: 'CRM Filter (JSON)', type: 'textarea', placeholder: '{"tag": "lead", "status": "active"} — leave blank for all' },
            { name: 'manual_phones', label: 'Manual Phones (comma-separated)', type: 'textarea', placeholder: '+1234567890, +0987654321' },
            { name: 'send_delay_ms', label: 'Delay Between Sends (ms)', type: 'number', default: 1000, min: 200, max: 10000 },
            { name: 'skip_opted_out', label: 'Skip Opted-Out Contacts', type: 'toggle', default: true },
          ],
        },
      },

      // ── WA Business API Template ───────────────────────────────────────────
      {
        name: 'wa_biz_config',
        label: 'Template Configuration',
        type: 'dynamic_group',
        watchField: 'message_type',
        conditionalFields: {
          wa_template: [
            { name: 'template_name', label: 'Template Name', type: 'text', required: true, placeholder: 'e.g. order_confirmation (from WA Business Manager)' },
            { name: 'template_language', label: 'Language', type: 'select', required: true, default: 'en',
              options: [
                { value: 'en', label: 'English' },
                { value: 'en_US', label: 'English (US)' },
                { value: 'ar', label: 'Arabic' },
                { value: 'es', label: 'Spanish' },
                { value: 'pt_BR', label: 'Portuguese (Brazil)' },
                { value: 'fr', label: 'French' },
                { value: 'de', label: 'German' },
                { value: 'hi', label: 'Hindi' },
                { value: 'id', label: 'Indonesian' },
                { value: 'tr', label: 'Turkish' },
              ],
            },
            { name: 'header_type', label: 'Header Type', type: 'select', default: 'none',
              options: [
                { value: 'none', label: 'None' },
                { value: 'text', label: 'Text' },
                { value: 'image', label: 'Image URL' },
                { value: 'video', label: 'Video URL' },
                { value: 'document', label: 'Document URL' },
              ],
            },
            { name: 'header_value', label: 'Header Content', type: 'text', placeholder: 'Text or media URL for the header component' },
            { name: 'body_variables', label: 'Body Variables (JSON)', type: 'textarea', placeholder: '{"1": "{{contact.name}}", "2": "{{order_id}}", "3": "{{amount}}"}' },
            { name: 'footer_text', label: 'Footer Text', type: 'text', placeholder: 'Optional footer line' },
          ],
        },
      },

      // ── Interactive Buttons ────────────────────────────────────────────────
      {
        name: 'interactive_btn_config',
        label: 'Interactive Message',
        type: 'dynamic_group',
        watchField: 'message_type',
        conditionalFields: {
          interactive_buttons: [
            { name: 'header_text', label: 'Header Text (optional)', type: 'text', placeholder: 'Bold header above the message' },
            { name: 'body_text', label: 'Body Message', type: 'textarea', required: true, placeholder: 'Main message body — max 1024 chars' },
            { name: 'footer_text', label: 'Footer Text (optional)', type: 'text', placeholder: 'Italic footer below the message' },
          ],
        },
      },
      {
        name: 'buttons_config',
        label: 'Buttons (max 3)',
        type: 'section',
        fields: [
          { name: 'btn_1_label', label: 'Button 1 Label', type: 'text', placeholder: 'e.g. Yes, Confirm, Learn More' },
          { name: 'btn_1_type', label: 'Button 1 Type', type: 'select', default: 'quick_reply',
            options: [{ value: 'quick_reply', label: 'Quick Reply' }, { value: 'url', label: 'Open URL' }, { value: 'phone', label: 'Call Phone' }] },
          { name: 'btn_1_value', label: 'Button 1 Value (URL / phone)', type: 'text', placeholder: 'https://… or +1234567890 (for URL/phone types)' },
          { name: 'btn_2_label', label: 'Button 2 Label', type: 'text', placeholder: 'e.g. No, Reschedule' },
          { name: 'btn_2_type', label: 'Button 2 Type', type: 'select', default: 'quick_reply',
            options: [{ value: 'quick_reply', label: 'Quick Reply' }, { value: 'url', label: 'Open URL' }, { value: 'phone', label: 'Call Phone' }] },
          { name: 'btn_2_value', label: 'Button 2 Value', type: 'text', placeholder: 'URL or phone (leave blank for quick reply)' },
          { name: 'btn_3_label', label: 'Button 3 Label', type: 'text', placeholder: 'Optional third button' },
          { name: 'btn_3_type', label: 'Button 3 Type', type: 'select', default: 'quick_reply',
            options: [{ value: 'quick_reply', label: 'Quick Reply' }, { value: 'url', label: 'Open URL' }, { value: 'phone', label: 'Call Phone' }] },
          { name: 'btn_3_value', label: 'Button 3 Value', type: 'text', placeholder: 'URL or phone (leave blank for quick reply)' },
        ],
      },

      // ── Interactive List ───────────────────────────────────────────────────
      {
        name: 'interactive_list_config',
        label: 'List Menu',
        type: 'dynamic_group',
        watchField: 'message_type',
        conditionalFields: {
          interactive_list: [
            { name: 'header_text', label: 'Header Text (optional)', type: 'text', placeholder: 'Bold header' },
            { name: 'body_text', label: 'Body Message', type: 'textarea', required: true, placeholder: 'Describe the list options to the user' },
            { name: 'footer_text', label: 'Footer Text (optional)', type: 'text', placeholder: 'Italic footer' },
            { name: 'list_button_label', label: 'Menu Button Label', type: 'text', required: true, placeholder: 'e.g. Choose an option' },
            {
              name: 'list_sections',
              label: 'List Sections (JSON)',
              type: 'textarea',
              required: true,
              placeholder: '[{"title":"Plans","rows":[{"id":"basic","title":"Basic","description":"$10/mo"},{"id":"pro","title":"Pro","description":"$30/mo"}]}]',
            },
          ],
        },
      },

      // ── Plain text (24h window) ───────────────────────────────────────────
      {
        name: 'plain_text_config',
        label: 'Message',
        type: 'dynamic_group',
        watchField: 'message_type',
        conditionalFields: {
          plain_text: [
            { name: 'body_text', label: 'Message Body', type: 'textarea', required: true, placeholder: 'Free-form message (only valid within the 24h customer service window)' },
          ],
          broadcast: [
            { name: 'body_text', label: 'Broadcast Message', type: 'textarea', required: true, placeholder: 'Message sent to every recipient in the audience. Use {{contact.name}} etc.' },
          ],
        },
      },

      // ── Channel / Advanced ────────────────────────────────────────────────
      {
        name: 'advanced',
        label: 'Advanced',
        type: 'section',
        fields: [
          { name: 'channel_id', label: 'WhatsApp Channel ID', type: 'text', placeholder: 'Leave blank for default connected channel' },
          { name: 'link_to_crm', label: 'Link Conversation to CRM Contact', type: 'toggle', default: true },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  send_email: {
    type: 'send_email',
    label: 'Send Email',
    icon: 'Mail',
    iconComponent: Mail,
    color: 'from-blue-500 to-indigo-600',
    category: 'actions',
    description: 'Full email marketing node — single send, bulk BCC blast, or individual broadcast to a CRM list. Supports plain text and raw HTML bodies.',
    fields: [
      // ── Send mode ──────────────────────────────────────────────────────────
      {
        name: 'send_mode',
        label: 'Send Mode',
        type: 'select',
        required: true,
        default: 'single',
        options: [
          { value: 'single', label: 'Single Email' },
          { value: 'broadcast_individual', label: 'Broadcast — Individual (one per contact)' },
          { value: 'broadcast_bcc', label: 'Broadcast — BCC Blast (one email, all BCC)' },
        ],
      },

      // ── Target (changes per send mode) ────────────────────────────────────
      {
        name: 'target_config',
        label: 'Recipients',
        type: 'dynamic_group',
        watchField: 'send_mode',
        conditionalFields: {
          single: [
            { name: 'to', label: 'To', type: 'text', required: true, placeholder: '{{contact.email}} or user@example.com' },
            { name: 'cc', label: 'CC (comma-separated)', type: 'text', placeholder: 'cc@example.com, cc2@example.com' },
            { name: 'bcc', label: 'BCC (comma-separated)', type: 'text', placeholder: 'bcc@example.com' },
          ],
          broadcast_individual: [
            { name: 'audience_source', label: 'Audience Source', type: 'select', required: true, default: 'crm_segment',
              options: [
                { value: 'crm_segment', label: 'CRM Segment / Filter' },
                { value: 'crm_all', label: 'All CRM Contacts' },
                { value: 'manual_list', label: 'Manual Email List' },
              ],
            },
            { name: 'crm_filter', label: 'CRM Filter (JSON)', type: 'textarea', placeholder: '{"tag": "newsletter", "status": "active"}' },
            { name: 'manual_emails', label: 'Manual Email List (comma-separated)', type: 'textarea', placeholder: 'a@ex.com, b@ex.com' },
            { name: 'send_delay_ms', label: 'Delay Between Sends (ms)', type: 'number', default: 500, min: 100, max: 10000 },
          ],
          broadcast_bcc: [
            { name: 'audience_source', label: 'Audience Source', type: 'select', required: true, default: 'crm_segment',
              options: [
                { value: 'crm_segment', label: 'CRM Segment / Filter' },
                { value: 'crm_all', label: 'All CRM Contacts' },
                { value: 'manual_list', label: 'Manual Email List' },
              ],
            },
            { name: 'crm_filter', label: 'CRM Filter (JSON)', type: 'textarea', placeholder: '{"tag": "newsletter"}' },
            { name: 'manual_emails', label: 'Manual BCC List (comma-separated)', type: 'textarea', placeholder: 'a@ex.com, b@ex.com' },
            { name: 'bcc_batch_size', label: 'BCC Batch Size', type: 'number', default: 50, min: 1, max: 500 },
          ],
        },
      },

      // ── From / Reply-To ────────────────────────────────────────────────────
      {
        name: 'from_config',
        label: 'Sender',
        type: 'section',
        fields: [
          { name: 'from_name', label: 'From Name', type: 'text', placeholder: '{{company_name}} or your name' },
          { name: 'from_email', label: 'From Email', type: 'text', placeholder: 'noreply@yourdomain.com (uses connected channel default if blank)' },
          { name: 'reply_to', label: 'Reply-To', type: 'text', placeholder: 'support@yourdomain.com' },
        ],
      },

      // ── Subject ────────────────────────────────────────────────────────────
      {
        name: 'email_subject',
        label: 'Subject Line',
        type: 'text',
        required: true,
        placeholder: 'Hey {{contact.name}}, here\'s your update',
      },

      // ── Body format + content ──────────────────────────────────────────────
      {
        name: 'body_format',
        label: 'Body Format',
        type: 'select',
        required: true,
        default: 'plain_text',
        options: [
          { value: 'plain_text', label: 'Plain Text' },
          { value: 'html', label: 'HTML' },
        ],
      },
      {
        name: 'body_content',
        label: 'Email Body',
        type: 'dynamic_group',
        watchField: 'body_format',
        conditionalFields: {
          plain_text: [
            { name: 'email_body', label: 'Body (plain text)', type: 'textarea', required: true, placeholder: 'Hi {{contact.name}},\n\nYour message here…' },
          ],
          html: [
            { name: 'email_body', label: 'Body (HTML)', type: 'textarea', required: true, placeholder: '<h1>Hello {{contact.name}}</h1>\n<p>Your content here…</p>\n<a href="{{cta_link}}">Click here</a>' },
          ],
        },
      },

      // ── Tracking & compliance ──────────────────────────────────────────────
      {
        name: 'tracking',
        label: 'Tracking & Compliance',
        type: 'section',
        fields: [
          { name: 'track_opens', label: 'Track Opens', type: 'toggle', default: true },
          { name: 'track_clicks', label: 'Track Clicks', type: 'toggle', default: true },
          { name: 'include_unsubscribe', label: 'Include Unsubscribe Link', type: 'toggle', default: true },
          { name: 'skip_unsubscribed', label: 'Skip Unsubscribed Contacts', type: 'toggle', default: true },
        ],
      },

      // ── Channel ────────────────────────────────────────────────────────────
      {
        name: 'channel_id',
        label: 'Email Channel ID (optional)',
        type: 'text',
        placeholder: 'Leave blank to use the default connected email channel',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  send_sms: {
    type: 'send_sms',
    label: 'Send SMS',
    icon: 'SmartphoneNfc',
    iconComponent: SmartphoneNfc,
    color: 'from-amber-500 to-orange-600',
    category: 'actions',
    description: 'Send SMS — single message or broadcast to a CRM segment. Supports custom sender IDs and opt-out handling.',
    fields: [
      // ── Send mode ──────────────────────────────────────────────────────────
      {
        name: 'send_mode',
        label: 'Send Mode',
        type: 'select',
        required: true,
        default: 'single',
        options: [
          { value: 'single', label: 'Single SMS' },
          { value: 'broadcast', label: 'Broadcast to CRM Segment' },
        ],
      },

      // ── Target ────────────────────────────────────────────────────────────
      {
        name: 'sms_target',
        label: 'Recipients',
        type: 'dynamic_group',
        watchField: 'send_mode',
        conditionalFields: {
          single: [
            { name: 'to', label: 'Recipient Phone', type: 'text', required: true, placeholder: '{{contact.phone}} or +1234567890' },
          ],
          broadcast: [
            { name: 'audience_source', label: 'Audience Source', type: 'select', required: true, default: 'crm_segment',
              options: [
                { value: 'crm_segment', label: 'CRM Segment / Filter' },
                { value: 'crm_all', label: 'All CRM Contacts with Phone' },
                { value: 'manual_list', label: 'Manual Phone List' },
              ],
            },
            { name: 'crm_filter', label: 'CRM Filter (JSON)', type: 'textarea', placeholder: '{"tag": "promo_subscriber"}' },
            { name: 'manual_phones', label: 'Manual Phones (comma-separated)', type: 'textarea', placeholder: '+1234567890, +0987654321' },
            { name: 'send_delay_ms', label: 'Delay Between Sends (ms)', type: 'number', default: 500, min: 100, max: 5000 },
            { name: 'skip_opted_out', label: 'Skip Opted-Out Contacts', type: 'toggle', default: true },
          ],
        },
      },

      // ── Message ────────────────────────────────────────────────────────────
      {
        name: 'sms_message',
        label: 'Message (160 chars = 1 SMS segment)',
        type: 'textarea',
        required: true,
        placeholder: 'Hi {{contact.name}}, your message here… Keep under 160 chars to avoid multi-part billing.',
      },

      // ── Sender & advanced ─────────────────────────────────────────────────
      {
        name: 'sms_advanced',
        label: 'Advanced',
        type: 'section',
        fields: [
          { name: 'sender_id', label: 'Sender ID / From', type: 'text', placeholder: 'Custom alphanumeric sender ID or leave blank for default' },
          { name: 'channel_id', label: 'SMS Channel ID (optional)', type: 'text', placeholder: 'Leave blank for default SMS channel' },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  send_telegram: {
    type: 'send_telegram',
    label: 'Send Telegram',
    icon: 'Send',
    iconComponent: Send,
    color: 'from-sky-500 to-blue-600',
    category: 'actions',
    description: 'Send Telegram messages — plain text, Markdown/HTML, inline keyboard buttons, or broadcast to a CRM segment.',
    fields: [
      // ── Send mode ──────────────────────────────────────────────────────────
      {
        name: 'send_mode',
        label: 'Send Mode',
        type: 'select',
        required: true,
        default: 'single',
        options: [
          { value: 'single', label: 'Single Message' },
          { value: 'broadcast', label: 'Broadcast to CRM Segment' },
        ],
      },

      // ── Target ────────────────────────────────────────────────────────────
      {
        name: 'tg_target',
        label: 'Recipient',
        type: 'dynamic_group',
        watchField: 'send_mode',
        conditionalFields: {
          single: [
            { name: 'chat_id', label: 'Chat ID / Username', type: 'text', required: true, placeholder: '{{contact.telegram_id}} or @username' },
          ],
          broadcast: [
            { name: 'audience_source', label: 'Audience Source', type: 'select', required: true, default: 'crm_segment',
              options: [
                { value: 'crm_segment', label: 'CRM Segment / Filter' },
                { value: 'crm_all', label: 'All CRM Contacts with Telegram' },
                { value: 'manual_list', label: 'Manual Chat ID List' },
              ],
            },
            { name: 'crm_filter', label: 'CRM Filter (JSON)', type: 'textarea', placeholder: '{"tag": "telegram_subscriber"}' },
            { name: 'manual_chat_ids', label: 'Manual Chat IDs (comma-separated)', type: 'textarea', placeholder: '123456789, 987654321' },
            { name: 'send_delay_ms', label: 'Delay Between Sends (ms)', type: 'number', default: 500, min: 200, max: 5000 },
          ],
        },
      },

      // ── Format & body ─────────────────────────────────────────────────────
      {
        name: 'parse_mode',
        label: 'Text Format',
        type: 'select',
        default: 'Markdown',
        options: [
          { value: 'Markdown', label: 'Markdown (*bold*, _italic_, `code`)' },
          { value: 'HTML', label: 'HTML (<b>, <i>, <a>)' },
          { value: 'plain', label: 'Plain Text' },
        ],
      },
      {
        name: 'tg_message',
        label: 'Message Body',
        type: 'textarea',
        required: true,
        placeholder: 'Hi {{contact.name}}, your message here…\n\nUse *bold*, _italic_, [link text](https://…) with Markdown.',
      },

      // ── Inline keyboard buttons ────────────────────────────────────────────
      {
        name: 'inline_keyboard',
        label: 'Inline Keyboard Buttons',
        type: 'section',
        fields: [
          { name: 'btn_1_label', label: 'Button 1 Label', type: 'text', placeholder: 'e.g. View Order' },
          { name: 'btn_1_url', label: 'Button 1 URL', type: 'text', placeholder: 'https://… (leave blank for callback-only)' },
          { name: 'btn_1_callback', label: 'Button 1 Callback Data', type: 'text', placeholder: 'btn_view_order' },
          { name: 'btn_2_label', label: 'Button 2 Label', type: 'text', placeholder: 'e.g. Contact Support' },
          { name: 'btn_2_url', label: 'Button 2 URL', type: 'text', placeholder: 'https://…' },
          { name: 'btn_2_callback', label: 'Button 2 Callback Data', type: 'text', placeholder: 'btn_support' },
          { name: 'disable_web_preview', label: 'Disable Link Preview', type: 'toggle', default: false },
          { name: 'silent', label: 'Send Silently (no notification sound)', type: 'toggle', default: false },
        ],
      },

      // ── Channel ───────────────────────────────────────────────────────────
      {
        name: 'channel_id',
        label: 'Telegram Channel ID (optional)',
        type: 'text',
        placeholder: 'Leave blank for default connected bot',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  send_instagram: {
    type: 'send_instagram',
    label: 'Send Instagram DM',
    icon: 'MessageSquare',
    iconComponent: MessageSquare,
    color: 'from-pink-500 to-rose-600',
    category: 'actions',
    description: 'Send Instagram Direct Messages — plain text, quick-reply buttons, or generic card templates. Requires Instagram Messaging API access.',
    fields: [
      // ── Message type ──────────────────────────────────────────────────────
      {
        name: 'message_type',
        label: 'Message Type',
        type: 'select',
        required: true,
        default: 'text',
        options: [
          { value: 'text', label: 'Text Message' },
          { value: 'quick_replies', label: 'Quick Replies' },
          { value: 'generic_card', label: 'Generic Card (title + image + CTA)' },
          { value: 'ice_breakers', label: 'Ice Breakers (FAQ buttons)' },
        ],
      },

      // ── Recipient ─────────────────────────────────────────────────────────
      { name: 'recipient_id', label: 'Recipient IGSID', type: 'text', required: true, placeholder: '{{contact.instagram_id}} — Instagram-scoped user ID' },

      // ── Text message ──────────────────────────────────────────────────────
      {
        name: 'ig_text_config',
        label: 'Message',
        type: 'dynamic_group',
        watchField: 'message_type',
        conditionalFields: {
          text: [
            { name: 'ig_message', label: 'Message Text', type: 'textarea', required: true, placeholder: 'Hi {{contact.name}}, thanks for your interest! How can we help?' },
          ],
          quick_replies: [
            { name: 'ig_message', label: 'Message Text', type: 'textarea', required: true, placeholder: 'What can we help you with today?' },
          ],
          generic_card: [
            { name: 'card_title', label: 'Card Title', type: 'text', required: true, placeholder: '{{product_name}}' },
            { name: 'card_subtitle', label: 'Card Subtitle', type: 'text', placeholder: '{{product_description}}' },
            { name: 'card_image_url', label: 'Card Image URL', type: 'text', placeholder: 'https://… (1:1 or 1.91:1 ratio)' },
          ],
          ice_breakers: [
            { name: 'ig_message', label: 'Greeting Message', type: 'textarea', required: true, placeholder: 'Welcome! Here are some common questions:' },
          ],
        },
      },

      // ── Quick reply buttons ────────────────────────────────────────────────
      {
        name: 'quick_replies_config',
        label: 'Quick Reply Buttons (max 13)',
        type: 'section',
        fields: [
          { name: 'qr_1_title', label: 'Button 1', type: 'text', placeholder: 'e.g. Track my order' },
          { name: 'qr_1_payload', label: 'Button 1 Payload', type: 'text', placeholder: 'TRACK_ORDER (sent back as postback)' },
          { name: 'qr_2_title', label: 'Button 2', type: 'text', placeholder: 'e.g. Talk to support' },
          { name: 'qr_2_payload', label: 'Button 2 Payload', type: 'text', placeholder: 'SUPPORT' },
          { name: 'qr_3_title', label: 'Button 3', type: 'text', placeholder: 'e.g. See our products' },
          { name: 'qr_3_payload', label: 'Button 3 Payload', type: 'text', placeholder: 'PRODUCTS' },
        ],
      },

      // ── Generic card CTA buttons ──────────────────────────────────────────
      {
        name: 'card_buttons_config',
        label: 'Card Buttons (max 3)',
        type: 'section',
        fields: [
          { name: 'card_btn_1_title', label: 'CTA Button 1', type: 'text', placeholder: 'e.g. Shop Now' },
          { name: 'card_btn_1_type', label: 'Type', type: 'select', default: 'web_url',
            options: [{ value: 'web_url', label: 'Open URL' }, { value: 'postback', label: 'Postback' }] },
          { name: 'card_btn_1_value', label: 'URL / Payload', type: 'text', placeholder: 'https://… or POSTBACK_PAYLOAD' },
          { name: 'card_btn_2_title', label: 'CTA Button 2', type: 'text', placeholder: 'e.g. Learn More' },
          { name: 'card_btn_2_type', label: 'Type', type: 'select', default: 'web_url',
            options: [{ value: 'web_url', label: 'Open URL' }, { value: 'postback', label: 'Postback' }] },
          { name: 'card_btn_2_value', label: 'URL / Payload', type: 'text', placeholder: 'https://…' },
        ],
      },

      // ── Channel ───────────────────────────────────────────────────────────
      {
        name: 'channel_id',
        label: 'Instagram Channel ID (optional)',
        type: 'text',
        placeholder: 'Leave blank for default connected Instagram account',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // SEND REPLY NODE — Replies to a conversation via unified inbox
  // ---------------------------------------------------------------------------
  send_reply: {
    type: 'send_reply',
    label: 'Send Reply',
    icon: 'Reply',
    iconComponent: Reply,
    color: 'from-teal-500 to-emerald-600',
    category: 'actions',
    description: 'Sends a reply to a conversation in the unified inbox. Can use an AI-generated draft from an upstream AI node, or a static message template.',
    fields: [
      {
        name: 'conversationId',
        label: 'Conversation ID',
        type: 'text',
        placeholder: '{{inbox_trigger_0.conversationId}} — auto-filled from Inbox Trigger',
      },
      {
        name: 'useAiReply',
        label: 'Use AI-generated reply',
        type: 'toggle',
        default: true,
      },
      {
        name: 'messageContent',
        label: 'Static Message (if not using AI reply)',
        type: 'textarea',
        placeholder: 'Hello {{contact.name}}, thanks for reaching out…',
      },
      {
        name: 'updateStatusAfterSend',
        label: 'Update Conversation Status After Send',
        type: 'select',
        options: [
          { value: 'none', label: 'Keep unchanged' },
          { value: 'resolved', label: 'Mark as Resolved' },
          { value: 'pending', label: 'Mark as Pending' },
          { value: 'snoozed', label: 'Snooze' },
          { value: 'open', label: 'Keep Open' },
        ],
        default: 'none',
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
    data: [],
    plugins: [],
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
  data: 'Data & Integration',
  plugins: 'Plugins',
};

export default NODE_SCHEMAS;
