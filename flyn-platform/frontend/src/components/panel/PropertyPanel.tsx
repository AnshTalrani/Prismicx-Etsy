/**
 * PropertyPanel Component
 * -----------------------
 * Dynamic form panel that renders fields based on selected node's schema.
 */

import React from 'react';
import { X, Trash2 } from 'lucide-react';
import { useFlowStore, useSelectedNode } from '@/hooks/useFlowStore';
import { SchemaField } from '@/config/nodeSchemas';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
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

  // Render a field based on its type
  const renderField = (field: SchemaField) => {
    if (!selectedNode) return null;
    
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
                    const current = (fieldValue as string) || '';
                    handleFieldChange(field.name, current + template);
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

      default:
        return null;
    }
  };

  // No node selected state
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

  const schema = selectedNode.data.schema;
  const IconComponent = schema?.iconComponent;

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
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {schema?.fields?.map((field) => renderField(field))}
        </div>
      </ScrollArea>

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
