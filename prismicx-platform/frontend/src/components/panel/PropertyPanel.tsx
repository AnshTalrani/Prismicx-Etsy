/**
 * PropertyPanel Component
 * -----------------------
 * Dynamic form panel that renders fields based on selected node's schema.
 */

import React from 'react';
import { X, Trash2 } from 'lucide-react';
import { useFlowStore, useSelectedNode } from '@/hooks/useFlowStore';
import { SchemaField } from '@/config/nodeSchemas';
import { useDynamicSchemaFields } from '@/hooks/useDynamicSchemaFields';
import { Button } from '@/components/ui/button';
import NodeTestPanel from './NodeTestPanel';
import {
  TextInput,
  SelectInput,
  TextareaInput,
  ToggleInput,
  NumberInput,
  SliderInput,
  SectionInput,
  VariableInput,
} from './inputs';
import NodeOutputPicker from './inputs/NodeOutputPicker';
import { useTestRunStore } from '@/hooks/useTestRunStore';

// Fields that should use VariableInput (support dynamic variables)
const VARIABLE_ENABLED_FIELDS = [
  'list_source',
  'target',
  'payload',
  'context_data',
  'filter_value',
  'compare_value',
  'subject',
  'message',
  'instruction',
  'message_body',
  'query',
  'content',
  'body',
  'template',
  'script',
  // Channel node fields
  'wa_message',
  'email_body',
  'email_subject',
  'sms_message',
  'tg_message',
  'ig_message',
  'body_text',
  'header_text',
  'footer_text',
  'card_title',
  'card_subtitle',
  'list_sections',
  'body_variables',
  'crm_filter',
  'manual_phones',
  'manual_emails',
  'manual_chat_ids',
];

// ============================================================================
// COMPONENT
// ============================================================================

const PropertyPanel: React.FC = () => {
  const selectedNode = useSelectedNode();
  const clearSelection = useFlowStore((state) => state.clearSelection);
  const removeNode = useFlowStore((state) => state.removeNode);
  const updateNodeConfig = useFlowStore((state) => state.updateNodeConfig);
  const updateNestedNodeConfig = useFlowStore((state) => state.updateNestedNodeConfig);

  // Hooks must be called unconditionally — before any early returns
  const schema = selectedNode?.data.schema;
  const dynamicFields = useDynamicSchemaFields(
    selectedNode?.data.nodeType || '',
    schema?.fields || [],
  );
  const IconComponent = schema?.iconComponent;

  // Handle field change
  const handleFieldChange = (fieldName: string, value: unknown) => {
    if (selectedNode) {
      updateNodeConfig(selectedNode.id, fieldName, value);
    }
  };

  // Handle nested field change (for sections)
  const handleNestedFieldChange = (sectionName: string, fieldName: string, value: unknown) => {
    if (selectedNode) {
      updateNestedNodeConfig(selectedNode.id, sectionName, fieldName, value);
    }
  };

  // Handle delete node
  const handleDelete = () => {
    if (selectedNode) {
      removeNode(selectedNode.id);
    }
  };

  // No node selected state — return AFTER all hooks have been called
  if (!selectedNode) {
    return (
      <div className="h-full bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-sm text-muted-foreground">Properties</h3>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center text-muted-foreground/60">
            <div className="text-4xl mb-3">👆</div>
            <p className="text-sm">Select a node to configure</p>
          </div>
        </div>
      </div>
    );
  }

  // Render a field based on its type
  const renderField = (field: SchemaField) => {
    const config = selectedNode.data.config || {};
    const fieldValue = config[field.name];
    const supportsVariables = VARIABLE_ENABLED_FIELDS.includes(field.name);

    switch (field.type) {
      case 'text':
        // Use VariableInput for fields that support dynamic variables
        if (supportsVariables) {
          return (
            <div key={field.name}>
              <VariableInput
                name={field.name}
                label={field.label}
                value={fieldValue as string || ''}
                onChange={handleFieldChange}
                placeholder={field.placeholder}
                required={field.required}
              />
              {/* Variable picker — only when test data exists */}
              {selectedNode && (
                <NodeOutputPicker
                  currentNodeId={selectedNode.id}
                  onInsert={(template) => {
                    // For single-line text: replace if empty, else append
                    const current = (fieldValue as string) || '';
                    handleFieldChange(field.name, current ? current + template : template);
                  }}
                />
              )}
            </div>
          );
        }
        return (
          <TextInput
            key={field.name}
            name={field.name}
            label={field.label}
            value={fieldValue as string || ''}
            onChange={handleFieldChange}
            placeholder={field.placeholder}
            required={field.required}
          />
        );

      case 'select':
        return (
          <SelectInput
            key={field.name}
            name={field.name}
            label={field.label}
            value={fieldValue as string || (field.default as string) || ''}
            onChange={handleFieldChange}
            options={field.options || []}
            required={field.required}
          />
        );

      case 'textarea':
        return (
          <div key={field.name}>
            <TextareaInput
              name={field.name}
              label={field.label}
              value={fieldValue as string || ''}
              onChange={handleFieldChange}
              placeholder={field.placeholder}
              required={field.required}
            />
            {/* Variable picker — only when test data exists */}
            {supportsVariables && selectedNode && (
              <NodeOutputPicker
                currentNodeId={selectedNode.id}
                onInsert={(template) => {
                  const current = (fieldValue as string) || '';
                  handleFieldChange(field.name, current + template);
                }}
              />
            )}
          </div>
        );

      case 'toggle':
      case 'checkbox':
        return (
          <ToggleInput
            key={field.name}
            name={field.name}
            label={field.label}
            value={fieldValue as boolean ?? (field.default as boolean) ?? false}
            onChange={handleFieldChange}
          />
        );

      case 'number':
        return (
          <NumberInput
            key={field.name}
            name={field.name}
            label={field.label}
            value={fieldValue as number ?? (field.default as number)}
            onChange={handleFieldChange}
            min={field.min}
            max={field.max}
            placeholder={field.placeholder}
            required={field.required}
          />
        );

      case 'slider':
        return (
          <SliderInput
            key={field.name}
            name={field.name}
            label={field.label}
            value={fieldValue as number ?? (field.default as number) ?? field.min ?? 0}
            onChange={handleFieldChange}
            min={field.min}
            max={field.max}
            step={field.step}
          />
        );

      case 'section':
        return (
          <SectionInput
            key={field.name}
            name={field.name}
            label={field.label}
            fields={field.fields || []}
            value={(fieldValue as Record<string, unknown>) || {}}
            onChange={handleNestedFieldChange}
          />
        );

      case 'dynamic_group': {
        if (!field.watchField || !field.conditionalFields) return null;
        const watchValue = (config[field.watchField] as string) || '';
        const subFields = field.conditionalFields[watchValue] || [];
        if (subFields.length === 0) return null;
        const groupValue = (fieldValue as Record<string, unknown>) || {};

        return (
          <div key={field.name} className="space-y-3">
            <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-3">
              {subFields.map((sub) => {
                const subVal = groupValue[sub.name];

                if (sub.type === 'select') {
                  return (
                    <SelectInput
                      key={sub.name}
                      name={sub.name}
                      label={sub.label}
                      value={(subVal as string) || (sub.default as string) || ''}
                      onChange={(name, val) => handleNestedFieldChange(field.name, name, val)}
                      options={sub.options || []}
                      required={sub.required}
                    />
                  );
                }

                if (sub.type === 'number') {
                  return (
                    <NumberInput
                      key={sub.name}
                      name={sub.name}
                      label={sub.label}
                      value={(subVal as number) ?? (sub.default as number)}
                      onChange={(name, val) => handleNestedFieldChange(field.name, name, val)}
                      min={sub.min}
                      max={sub.max}
                      placeholder={sub.placeholder}
                      required={sub.required}
                    />
                  );
                }

                if (sub.type === 'toggle' || sub.type === 'checkbox') {
                  return (
                    <ToggleInput
                      key={sub.name}
                      name={sub.name}
                      label={sub.label}
                      value={(subVal as boolean) ?? (sub.default as boolean) ?? false}
                      onChange={(name, val) => handleNestedFieldChange(field.name, name, val)}
                    />
                  );
                }

                if (sub.type === 'textarea') {
                  return (
                    <div key={sub.name}>
                      <TextareaInput
                        name={sub.name}
                        label={sub.label}
                        value={(subVal as string) ?? (sub.default as string) ?? ''}
                        onChange={(name, val) => handleNestedFieldChange(field.name, name, val)}
                        placeholder={sub.placeholder}
                        required={sub.required}
                      />
                      {selectedNode && (
                        <NodeOutputPicker
                          currentNodeId={selectedNode.id}
                          onInsert={(template) => {
                            const cur = (subVal as string) || '';
                            handleNestedFieldChange(field.name, sub.name, cur + template);
                          }}
                        />
                      )}
                    </div>
                  );
                }

                // Default: text — use VariableInput for variable support
                return (
                  <div key={sub.name}>
                    <VariableInput
                      name={sub.name}
                      label={sub.label}
                      value={(subVal as string) || ''}
                      onChange={(name, val) => handleNestedFieldChange(field.name, name, val)}
                      placeholder={sub.placeholder}
                      required={sub.required}
                    />
                    {selectedNode && (
                      <NodeOutputPicker
                        currentNodeId={selectedNode.id}
                        onInsert={(template) => {
                          const cur = (subVal as string) || '';
                          handleNestedFieldChange(field.name, sub.name, cur ? cur + template : template);
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="h-full bg-card flex flex-col">
      {/* Panel Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {IconComponent && (
              <div className={`p-1.5 rounded-lg bg-gradient-to-r ${schema.color}`}>
                <IconComponent className="h-4 w-4 text-white" />
              </div>
            )}
            <div>
              <h3 className="font-semibold text-sm text-foreground">{selectedNode.data.label}</h3>
              <p className="text-xs text-muted-foreground">{schema?.description}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary"
            onClick={clearSelection}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Panel Body - Form Fields */}
      <div
        className="flex-1 min-h-0 overflow-y-auto custom-scrollbar"
        onWheel={(e) => e.stopPropagation()}
      >
        <div className="p-4 space-y-4">
          {dynamicFields.map((field) => renderField(field))}
        </div>
      </div>

      {/* Test Panel for Vapi / WebRTC nodes */}
      {selectedNode.data.nodeType && ['vapi', 'webrtc'].includes(selectedNode.data.nodeType) && (
        <NodeTestPanel
          nodeType={selectedNode.data.nodeType as 'vapi' | 'webrtc'}
          config={selectedNode.data.config || {}}
        />
      )}

      {/* Panel Footer - Delete Button */}
      <div className="p-4 border-t border-border">
        <Button
          variant="destructive"
          size="sm"
          className="w-full"
          onClick={handleDelete}
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Delete Node
        </Button>
      </div>
    </div>
  );
};

export default PropertyPanel;
