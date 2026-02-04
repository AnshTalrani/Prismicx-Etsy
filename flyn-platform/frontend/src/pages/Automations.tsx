/**
 * Automations Page - Visual Workflow Builder
 * -------------------------------------------
 * Schema-driven workflow builder with drag-drop, property panel,
 * and JSON compilation.
 */

import { useCallback, useRef, DragEvent } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion } from "framer-motion";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

// Schema & Store
import { NODE_SCHEMAS, getNodeSchemasByCategory, CATEGORY_LABELS, NodeSchema } from "@/config/nodeSchemas";
import { useFlowStore, FlowNode } from "@/hooks/useFlowStore";

// Node Components
import { nodeTypes } from "@/nodes";

// Property Panel
import PropertyPanel from "@/components/panel/PropertyPanel";

// Compiler
import { compileAndValidate, CompileResult } from "@/utils/flowCompiler";

// Orchestrator Service
import { orchestratorService } from "@/services/orchestrator";

// ============================================================================
// NODE PALETTE COMPONENT
// ============================================================================

interface NodePaletteItemProps {
  schema: NodeSchema;
}

const NodePaletteItem: React.FC<NodePaletteItemProps> = ({ schema }) => {
  const IconComponent = schema.iconComponent;

  const onDragStart = (event: DragEvent<HTMLDivElement>) => {
    event.dataTransfer.setData("application/reactflow", schema.type);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className={`
        flex items-center gap-2 p-2.5 rounded-lg 
        bg-gradient-to-r ${schema.color} 
        text-white cursor-grab active:cursor-grabbing 
        shadow-sm hover:shadow-md transition-all duration-200
        hover:scale-105
      `}
    >
      <IconComponent className="h-4 w-4" />
      <span className="text-sm font-medium">{schema.label}</span>
    </div>
  );
};

const NodePalette: React.FC = () => {
  const schemasByCategory = getNodeSchemasByCategory();

  return (
    <Card className="h-full border">
      <CardContent className="p-3">
        <p className="text-sm font-semibold text-foreground mb-4">Node Palette</p>

        {Object.entries(schemasByCategory).map(([category, schemas]) => (
          schemas.length > 0 && (
            <div key={category} className="mb-4">
              <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
                {CATEGORY_LABELS[category]}
              </p>
              <div className="space-y-2">
                {schemas.map((schema) => (
                  <NodePaletteItem key={schema.type} schema={schema} />
                ))}
              </div>
            </div>
          )
        ))}
      </CardContent>
    </Card>
  );
};

// ============================================================================
// FLOW CANVAS COMPONENT
// ============================================================================

const FlowCanvas: React.FC = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  const { toast } = useToast();

  // Store actions
  const nodes = useFlowStore((state) => state.nodes);
  const edges = useFlowStore((state) => state.edges);
  const onNodesChange = useFlowStore((state) => state.onNodesChange);
  const onEdgesChange = useFlowStore((state) => state.onEdgesChange);
  const onConnect = useFlowStore((state) => state.onConnect);
  const addNode = useFlowStore((state) => state.addNode);
  const setSelectedNode = useFlowStore((state) => state.setSelectedNode);
  const clearSelection = useFlowStore((state) => state.clearSelection);
  const isDirty = useFlowStore((state) => state.isDirty);
  const setDirty = useFlowStore((state) => state.setDirty);

  // Handle drag over (allow drop)
  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  // Handle drop (create new node)
  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      const nodeType = event.dataTransfer.getData("application/reactflow");

      // Check if valid node type
      if (!nodeType || !NODE_SCHEMAS[nodeType]) {
        return;
      }

      const schema = NODE_SCHEMAS[nodeType];

      // Get drop position
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // Create new node with unique ID
      const newNode: FlowNode = {
        id: `node_${Date.now()}`,
        type: nodeType === "decision" ? "decision" : "generic",
        position,
        data: {
          label: schema.label,
          nodeType: nodeType,
          schema: schema,
          config: {},
        },
      };

      addNode(newNode);
      setSelectedNode(newNode.id);

      toast({
        title: "Node Added",
        description: `${schema.label} node added to canvas.`,
      });
    },
    [screenToFlowPosition, addNode, setSelectedNode, toast]
  );

  // Handle canvas click (deselect)
  const onPaneClick = useCallback(() => {
    clearSelection();
  }, [clearSelection]);

  // Handle node click
  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: FlowNode) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode]
  );

  // Handle save
  const handleSave = useCallback(() => {
    const result: CompileResult = compileAndValidate(nodes, edges);

    if (!result.success) {
      toast({
        variant: "destructive",
        title: "Validation Failed",
        description: result.validation.errors.join("\n"),
      });
      return;
    }

    // Show warnings if any
    if (result.validation.warnings.length > 0) {
      toast({
        title: "Saved with Warnings",
        description: result.validation.warnings.join("\n"),
      });
    } else {
      toast({
        title: "Workflow Saved",
        description: `Saved workflow with ${result.workflow?.metadata.node_count} nodes.`,
      });
    }

    // Log compiled workflow for debugging
    console.log("Compiled Workflow:", JSON.stringify(result.workflow, null, 2));
    setDirty(false);
  }, [nodes, edges, toast, setDirty]);

  // Handle publish
  const handlePublish = useCallback(async () => {
    const result: CompileResult = compileAndValidate(nodes, edges);

    if (!result.success) {
      toast({
        variant: "destructive",
        title: "Cannot Publish",
        description: "Please fix all errors before publishing:\n" + result.validation.errors.join("\n"),
      });
      return;
    }

    if (!result.workflow) {
      toast({
        variant: "destructive",
        title: "Compilation Error",
        description: "Failed to compile workflow",
      });
      return;
    }

    try {
      // Execute workflow via backend orchestrator
      const response = await orchestratorService.executeWorkflow(result.workflow);

      console.log("📤 Workflow Execution Started:", response);

      toast({
        title: "Workflow Published & Running! 🚀",
        description: `Workflow started with ID: ${response.workflowRunId}. Status: ${response.status}`,
      });

      setDirty(false);
    } catch (error) {
      const err = error as Error;
      console.error("Failed to execute workflow:", err);

      toast({
        variant: "destructive",
        title: "Execution Failed",
        description: err.message || "Failed to execute workflow on backend",
      });
    }
  }, [nodes, edges, toast, setDirty]);

  return (
    <div className="h-[calc(100vh-3rem)] flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">Workflow Builder</h1>
          <p className="text-muted-foreground mt-1">
            Build powerful automations with visual blocks
            {isDirty && <span className="text-amber-500 ml-2">• Unsaved changes</span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={handleSave}>
            Save Draft
          </Button>
          <Button className="flyn-button-gradient" onClick={handlePublish}>
            Publish
          </Button>
        </div>
      </motion.div>

      {/* Builder Area */}
      <div className="flex-1 flex gap-4">
        {/* Node Palette */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="w-56 flex-shrink-0"
        >
          <NodePalette />
        </motion.div>

        {/* Flow Canvas */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="flex-1 rounded-xl overflow-hidden border bg-card"
          ref={reactFlowWrapper}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onPaneClick={onPaneClick}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            className="bg-muted/30"
            deleteKeyCode={["Backspace", "Delete"]}
            proOptions={{ hideAttribution: true }}
          >
            <Background color="hsl(var(--muted-foreground))" gap={20} size={1} />
            <Controls className="!bg-card !border !shadow-lg !rounded-lg" />
            <MiniMap
              className="!bg-card !border !rounded-lg"
              nodeColor={(node) => {
                const nodeType = (node.data as { nodeType?: string })?.nodeType;
                switch (nodeType) {
                  case "trigger":
                    return "#10b981";
                  case "action":
                    return "#8b5cf6";
                  case "wait":
                    return "#3b82f6";
                  case "decision":
                    return "#f59e0b";
                  case "ai_decision":
                    return "#ec4899";
                  case "approval":
                    return "#6366f1";
                  default:
                    return "#6b7280";
                }
              }}
            />
          </ReactFlow>
        </motion.div>

        {/* Property Panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <PropertyPanel />
        </motion.div>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN COMPONENT (with Provider)
// ============================================================================

const Automations: React.FC = () => {
  return (
    <AppLayout>
      <ReactFlowProvider>
        <FlowCanvas />
      </ReactFlowProvider>
    </AppLayout>
  );
};

export default Automations;
