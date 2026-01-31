/**
 * GenericNode Component
 * ----------------------
 * Universal node component that renders based on schema data.
 * Uses React.memo for performance optimization.
 */

import React, { memo, useCallback } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { useFlowStore } from '@/hooks/useFlowStore';
import { NodeData } from '@/hooks/useFlowStore';

// ============================================================================
// COMPONENT
// ============================================================================

const GenericNode: React.FC<NodeProps<NodeData>> = ({ id, data, selected }) => {
  const setSelectedNode = useFlowStore((state) => state.setSelectedNode);
  const selectedNodeId = useFlowStore((state) => state.selectedNodeId);

  const isSelected = selectedNodeId === id || selected;

  // Get icon component from schema
  const IconComponent = data.schema?.iconComponent;

  // Handle node click
  const handleClick = useCallback(() => {
    setSelectedNode(id);
  }, [id, setSelectedNode]);

  // Generate summary text from config
  const getSummaryText = (): string => {
    const config = data.config || {};
    
    switch (data.nodeType) {
      case 'trigger':
        return config.trigger_type 
          ? `On: ${config.trigger_type}` 
          : 'Configure trigger...';
      
      case 'action':
        if (config.action_type && config.target) {
          return `${config.action_type}: ${config.target}`;
        }
        return config.action_type ? `Type: ${config.action_type}` : 'Configure action...';
      
      case 'wait':
        if (config.wait_type === 'duration' && config.duration_value) {
          return `Wait ${config.duration_value} ${config.duration_unit || 'hours'}`;
        }
        if (config.wait_type === 'signal') {
          return config.signal_name ? `Until: ${config.signal_name}` : 'Wait for signal...';
        }
        return 'Configure wait...';
      
      case 'ai_decision':
        if (config.confidence_threshold) {
          return `Confidence ≥ ${config.confidence_threshold}%`;
        }
        return config.ai_task ? `Task: ${config.ai_task}` : 'Configure AI...';
      
      case 'approval':
        return config.title ? `${config.title}` : 'Configure approval...';
      
      default:
        return 'Click to configure';
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`
        relative px-4 py-3 rounded-xl shadow-lg min-w-[180px] max-w-[220px]
        bg-gradient-to-r ${data.schema?.color || 'from-gray-500 to-gray-600'}
        text-white cursor-pointer transition-all duration-200
        ${isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent shadow-xl scale-105' : 'hover:shadow-xl hover:scale-102'}
      `}
    >
      {/* Input Handle - Top (not for trigger nodes) */}
      {data.nodeType !== 'trigger' && (
        <Handle
          type="target"
          position={Position.Top}
          id="target"
          className="!bg-white !w-3 !h-3 !border-2 !border-current"
        />
      )}

      {/* Node Content */}
      <div className="flex items-center gap-2 mb-1">
        {IconComponent && <IconComponent className="h-4 w-4 flex-shrink-0" />}
        <span className="font-semibold text-sm truncate">{data.label}</span>
      </div>

      {/* Summary Text */}
      <div className="text-xs text-white/80 truncate">
        {getSummaryText()}
      </div>

      {/* Output Handle - Bottom */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="source"
        className="!bg-white !w-3 !h-3 !border-2 !border-current"
      />

      {/* Selection Indicator */}
      {isSelected && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full shadow-md" />
      )}
    </div>
  );
};

// Memoize for performance - prevents re-renders on canvas drag
export default memo(GenericNode);
