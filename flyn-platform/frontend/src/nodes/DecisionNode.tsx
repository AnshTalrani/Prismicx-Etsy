/**
 * DecisionNode Component
 * -----------------------
 * Special node with dual output handles for true/false branching.
 * Uses React.memo for performance optimization.
 */

import React, { memo, useCallback } from 'react';
import { Handle, Position } from '@xyflow/react';
import { GitBranch } from 'lucide-react';
import { useFlowStore } from '@/hooks/useFlowStore';
import { NodeData } from '@/hooks/useFlowStore';

// ============================================================================
// COMPONENT
// ============================================================================

interface DecisionNodeProps {
  id: string;
  data: NodeData;
  selected?: boolean;
}

const DecisionNode: React.FC<DecisionNodeProps> = ({ id, data, selected }) => {
  const setSelectedNode = useFlowStore((state) => state.setSelectedNode);
  const selectedNodeId = useFlowStore((state) => state.selectedNodeId);

  const isSelected = selectedNodeId === id || selected;

  // Handle node click
  const handleClick = useCallback(() => {
    setSelectedNode(id);
  }, [id, setSelectedNode]);

  // Get branch labels from config
  const trueLabel = (data.config?.true_label as string) || 'Yes';
  const falseLabel = (data.config?.false_label as string) || 'No';

  // Generate summary text from config
  const getSummaryText = (): string => {
    const config = data.config || {};
    
    if (config.field_name && config.compare_value) {
      const operator = config.operator || '=';
      return `${config.field_name} ${operator} ${config.compare_value}`;
    }
    
    if (config.condition_type) {
      return `Condition: ${config.condition_type}`;
    }
    
    return 'Configure condition...';
  };

  return (
    <div
      onClick={handleClick}
      className={`
        relative px-4 py-3 rounded-xl shadow-lg min-w-[180px] max-w-[220px]
        bg-gradient-to-r from-amber-500 to-orange-500
        text-white cursor-pointer transition-all duration-200
        ${isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent shadow-xl scale-105' : 'hover:shadow-xl hover:scale-102'}
      `}
    >
      {/* Input Handle - Top */}
      <Handle
        type="target"
        position={Position.Top}
        id="target"
        className="!bg-white !w-3 !h-3 !border-2 !border-current"
      />

      {/* Node Content */}
      <div className="flex items-center gap-2 mb-1">
        <GitBranch className="h-4 w-4 flex-shrink-0" />
        <span className="font-semibold text-sm truncate">{data.label}</span>
      </div>

      {/* Summary Text */}
      <div className="text-xs text-white/80 truncate mb-3">
        {getSummaryText()}
      </div>

      {/* Branch Labels */}
      <div className="flex justify-between text-[10px] font-medium px-2">
        <span className="text-green-200">{trueLabel}</span>
        <span className="text-red-200">{falseLabel}</span>
      </div>

      {/* Output Handles - Bottom (Two handles for branching) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        className="!bg-green-400 !w-3 !h-3 !border-2 !border-white !left-[25%]"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="false"
        className="!bg-red-400 !w-3 !h-3 !border-2 !border-white !left-[75%]"
      />

      {/* Selection Indicator */}
      {isSelected && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full shadow-md" />
      )}
    </div>
  );
};

// Memoize for performance - prevents re-renders on canvas drag
export default memo(DecisionNode);
