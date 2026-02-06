/**
 * Automations Page - Visual Workflow Builder
 * -------------------------------------------
 * Professional dark-themed workflow builder with inline node configuration.
 * Clean, subtle, and enterprise-ready design.
 */

import { useCallback, useRef, DragEvent, useState, useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useReactFlow,
  BackgroundVariant,
  Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { 
  Play, 
  Square, 
  Save, 
  Rocket, 
  Workflow,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Layers,
  PanelRightClose,
  PanelRightOpen,
  Settings2
} from "lucide-react";

// Schema & Store
import { NODE_SCHEMAS, getNodeSchemasByCategory, CATEGORY_LABELS, NodeSchema } from "@/config/nodeSchemas";
import { useFlowStore, FlowNode } from "@/hooks/useFlowStore";
import { useExecutionStore } from "@/hooks/useExecutionStore";

// App Sidebar
import AppSidebar from "@/components/AppSidebar";

// Node Components
import { nodeTypes } from "@/nodes";

// Property Panel
import PropertyPanel from "@/components/panel/PropertyPanel";

// Compiler
import { compileAndValidate, CompileResult } from "@/utils/flowCompiler";

// Orchestrator Service
import { orchestratorService } from "@/services/orchestrator";

// ============================================================================
// PROFESSIONAL PALETTE COLORS
// ============================================================================

const PALETTE_COLORS: Record<string, { accent: string; icon: string }> = {
  trigger: { accent: 'border-l-emerald-500', icon: 'text-emerald-400' },
  action: { accent: 'border-l-violet-500', icon: 'text-violet-400' },
  wait: { accent: 'border-l-blue-500', icon: 'text-blue-400' },
  decision: { accent: 'border-l-amber-500', icon: 'text-amber-400' },
  ai_decision: { accent: 'border-l-pink-500', icon: 'text-pink-400' },
  ai_action: { accent: 'border-l-purple-500', icon: 'text-purple-400' },
  approval: { accent: 'border-l-indigo-500', icon: 'text-indigo-400' },
  query_records: { accent: 'border-l-cyan-500', icon: 'text-cyan-400' },
  iterator: { accent: 'border-l-orange-500', icon: 'text-orange-400' },
};

// ============================================================================
// NODE PALETTE ITEM
// ============================================================================

interface NodePaletteItemProps {
  schema: NodeSchema;
}

const NodePaletteItem: React.FC<NodePaletteItemProps> = ({ schema }) => {
  const IconComponent = schema.iconComponent;
  const colors = PALETTE_COLORS[schema.type] || {
    accent: 'border-l-slate-500',
    icon: 'text-slate-400',
  };

  const onDragStart = (event: DragEvent<HTMLDivElement>) => {
    event.dataTransfer.setData("application/reactflow", schema.type);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <Tooltip delayDuration={500}>
      <TooltipTrigger asChild>
        <div
          draggable
          onDragStart={onDragStart}
          className={`
            flex items-center gap-3 px-3 py-2 rounded-lg 
            bg-slate-800/60 border-l-4 ${colors.accent}
            cursor-grab active:cursor-grabbing 
            hover:bg-slate-700/80 transition-all duration-150
            hover:translate-x-0.5 group
          `}
        >
          <IconComponent className={`h-4 w-4 ${colors.icon} transition-transform group-hover:scale-110`} />
          <span className="text-sm font-medium text-slate-200">{schema.label}</span>
        </div>
      </TooltipTrigger>
      <TooltipContent 
        side="right" 
        sideOffset={8}
        className="max-w-[280px] bg-slate-900 border-slate-700 shadow-xl"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <IconComponent className={`h-4 w-4 ${colors.icon}`} />
            <span className="font-semibold text-slate-100">{schema.label}</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            {schema.description}
          </p>
          <div className="pt-1 border-t border-slate-700/50">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">
              {CATEGORY_LABELS[schema.category]}
            </span>
          </div>
        </div>
      </TooltipContent>
    </Tooltip>
  );
};

// ============================================================================
// HOVER NAVIGATION SIDEBAR (Uses existing AppSidebar)
// ============================================================================

interface HoverNavProps {
  isVisible: boolean;
  onClose: () => void;
}

const HoverNav: React.FC<HoverNavProps> = ({ isVisible, onClose }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/40 z-40"
            onClick={onClose}
          />
          
          {/* AppSidebar Container */}
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed left-0 top-0 h-full z-50"
            onMouseLeave={onClose}
          >
            <AppSidebar isCollapsed={false} onToggle={onClose} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// NODE PALETTE
// ============================================================================

const NodePalette: React.FC = () => {
  const schemasByCategory = getNodeSchemasByCategory();

  return (
    <div className="h-full flex flex-col bg-slate-900 border-r border-slate-800">
      {/* Palette Header */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-200">Components</h3>
        </div>
        <p className="text-xs text-slate-500 mt-1">Drag to canvas</p>
      </div>

      {/* Palette Items */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 custom-scrollbar">
        {Object.entries(schemasByCategory).map(([category, schemas]) => (
          schemas.length > 0 && (
            <div key={category}>
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2 px-1">
                {CATEGORY_LABELS[category]}
              </p>
              <div className="space-y-1.5">
                {schemas.map((schema) => (
                  <NodePaletteItem key={schema.type} schema={schema} />
                ))}
              </div>
            </div>
          )
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// FLOW CANVAS COMPONENT
// ============================================================================

const FlowCanvas: React.FC = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  const { toast } = useToast();

  // Navigation hover state
  const [showNav, setShowNav] = useState(false);
  
  // Right sidebar state (starts closed, opens when node selected)
  const [showPropertyPanel, setShowPropertyPanel] = useState(false);

  // Store actions
  const nodes = useFlowStore((state) => state.nodes);
  const edges = useFlowStore((state) => state.edges);
  const selectedNodeId = useFlowStore((state) => state.selectedNodeId);
  const onNodesChange = useFlowStore((state) => state.onNodesChange);
  const onEdgesChange = useFlowStore((state) => state.onEdgesChange);
  const onConnect = useFlowStore((state) => state.onConnect);
  const addNode = useFlowStore((state) => state.addNode);
  const setSelectedNode = useFlowStore((state) => state.setSelectedNode);
  const clearSelection = useFlowStore((state) => state.clearSelection);
  const isDirty = useFlowStore((state) => state.isDirty);
  const setDirty = useFlowStore((state) => state.setDirty);

  // Execution store actions
  const isExecutionRunning = useExecutionStore((state) => state.isRunning);
  const startSimulation = useExecutionStore((state) => state.startSimulation);
  const stopSimulation = useExecutionStore((state) => state.stopSimulation);
  const resetExecution = useExecutionStore((state) => state.resetExecution);

  // Auto show/hide property panel based on node selection
  useEffect(() => {
    if (selectedNodeId) {
      setShowPropertyPanel(true);
    } else {
      setShowPropertyPanel(false);
    }
  }, [selectedNodeId]);

  // Handle drag over
  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  // Handle drop
  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const nodeType = event.dataTransfer.getData("application/reactflow");

      if (!nodeType || !NODE_SCHEMAS[nodeType]) return;

      const schema = NODE_SCHEMAS[nodeType];
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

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
        description: `${schema.label} added to canvas`,
      });
    },
    [screenToFlowPosition, addNode, setSelectedNode, toast]
  );

  // Handle canvas click
  const onPaneClick = useCallback(() => {
    clearSelection();
  }, [clearSelection]);

  // Handle node click
  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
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

    toast({
      title: "Workflow Saved",
      description: `${result.workflow?.metadata.node_count} nodes saved`,
    });

    console.log("Compiled Workflow:", JSON.stringify(result.workflow, null, 2));
    setDirty(false);
  }, [nodes, edges, toast, setDirty]);

  // Handle publish
  const handlePublish = useCallback(async () => {
    const result: CompileResult = compileAndValidate(nodes, edges);

    if (!result.success || !result.workflow) {
      toast({
        variant: "destructive",
        title: "Cannot Publish",
        description: result.validation.errors.join("\n"),
      });
      return;
    }

    try {
      const response = await orchestratorService.executeWorkflow(result.workflow);
      toast({
        title: "Published Successfully",
        description: `Workflow ID: ${response.workflowRunId}`,
      });
      setDirty(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Publish Failed",
        description: (error as Error).message,
      });
    }
  }, [nodes, edges, toast, setDirty]);

  // Handle test run
  const handleTestRun = useCallback(() => {
    if (nodes.length === 0) {
      toast({
        variant: "destructive",
        title: "No Nodes",
        description: "Add nodes to test the workflow",
      });
      return;
    }

    if (isExecutionRunning) {
      stopSimulation();
      resetExecution();
      toast({ title: "Test Stopped" });
      return;
    }

    const compiledResult = compileAndValidate(nodes, edges);
    console.log("═══════════════════════════════════════════════════════════");
    console.log("🚀 WORKFLOW TEST RUN - Compiled JSON:");
    console.log("═══════════════════════════════════════════════════════════");
    console.log(JSON.stringify(compiledResult.workflow, null, 2));
    console.log("═══════════════════════════════════════════════════════════");

    toast({
      title: "Test Running",
      description: "Watch nodes execute in sequence",
    });
    startSimulation(nodes);
  }, [nodes, edges, isExecutionRunning, startSimulation, stopSimulation, resetExecution, toast]);

  return (
    <div className="h-screen flex bg-slate-950 relative overflow-hidden">
      {/* Hover Navigation Sidebar */}
      <HoverNav isVisible={showNav} onClose={() => setShowNav(false)} />

      {/* Left Edge Hover Trigger Zone */}
      <div
        className="fixed left-0 top-0 w-2 h-full z-40 cursor-pointer"
        onMouseEnter={() => setShowNav(true)}
      >
        {/* Visual indicator line */}
        <div className="h-full w-0.5 bg-gradient-to-b from-violet-500/0 via-violet-500/30 to-violet-500/0 opacity-0 hover:opacity-100 transition-opacity" />
      </div>

      {/* Node Palette - Left Sidebar */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="w-56 flex-shrink-0"
      >
        <NodePalette />
      </motion.div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header Bar */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4"
        >
          {/* Left - Title */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/30">
              <Workflow className="h-5 w-5 text-violet-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-white">Workflow Builder</h1>
                {isDirty && (
                  <Badge variant="secondary" className="text-[10px] bg-amber-500/20 text-amber-400 border-amber-500/30">
                    Unsaved
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500">Visual automation designer</p>
            </div>
          </div>

          {/* Center - Stats */}
          <div className="hidden md:flex items-center gap-6">
            <div className="text-center">
              <p className="text-lg font-semibold text-white">{nodes.length}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">Nodes</p>
            </div>
            <div className="w-px h-8 bg-slate-700" />
            <div className="text-center">
              <p className="text-lg font-semibold text-white">{edges.length}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">Connections</p>
            </div>
          </div>

          {/* Right - Actions */}
          <div className="flex items-center gap-2">
            {/* Test Button */}
            <Button
              size="sm"
              variant="ghost"
              onClick={handleTestRun}
              className={`
                h-9 px-3 gap-2
                ${isExecutionRunning 
                  ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 hover:text-red-300' 
                  : 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 hover:text-amber-300'
                }
              `}
            >
              {isExecutionRunning ? (
                <>
                  <Square className="h-4 w-4" />
                  <span className="hidden sm:inline">Stop</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span className="hidden sm:inline">Test</span>
                </>
              )}
            </Button>

            {/* Save Button */}
            <Button
              size="sm"
              variant="ghost"
              onClick={handleSave}
              className="h-9 px-3 gap-2 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
            >
              <Save className="h-4 w-4" />
              <span className="hidden sm:inline">Save</span>
            </Button>

            {/* Publish Button */}
            <Button
              size="sm"
              onClick={handlePublish}
              className="h-9 px-4 gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white border-0"
            >
              <Rocket className="h-4 w-4" />
              <span className="hidden sm:inline">Publish</span>
              <ChevronRight className="h-3 w-3 hidden sm:inline" />
            </Button>
          </div>
        </motion.header>

        {/* Canvas */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex-1 relative"
          ref={reactFlowWrapper}
        >
          <ReactFlow
            nodes={nodes as unknown as Node[]}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onPaneClick={onPaneClick}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes as any}
            fitView
            deleteKeyCode={["Backspace", "Delete"]}
            proOptions={{ hideAttribution: true }}
            className="bg-slate-950"
            defaultEdgeOptions={{
              style: { stroke: '#475569', strokeWidth: 2 },
              type: 'smoothstep',
            }}
          >
            <Background 
              variant={BackgroundVariant.Dots}
              color="#334155" 
              gap={24} 
              size={1.5}
              className="bg-slate-950"
            />
            <Controls 
              className="react-flow-controls-dark"
            />
            <MiniMap
              className="!bg-slate-900 !border-slate-700 !rounded-lg"
              maskColor="rgba(15, 23, 42, 0.8)"
              nodeColor={(node) => {
                const nodeType = (node.data as { nodeType?: string })?.nodeType;
                const colorMap: Record<string, string> = {
                  trigger: "#10b981",
                  action: "#8b5cf6",
                  wait: "#3b82f6",
                  decision: "#f59e0b",
                  ai_decision: "#ec4899",
                  ai_action: "#a855f7",
                  approval: "#6366f1",
                  query_records: "#06b6d4",
                  iterator: "#f97316",
                };
                return colorMap[nodeType || ''] || "#64748b";
              }}
            />
          </ReactFlow>

          {/* Empty State */}
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="text-center"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/30 flex items-center justify-center">
                  <Sparkles className="h-8 w-8 text-violet-400" />
                </div>
                <h3 className="text-lg font-medium text-slate-300 mb-2">Start Building</h3>
                <p className="text-sm text-slate-500 max-w-xs">
                  Drag components from the left panel to create your automation workflow
                </p>
              </motion.div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Right Sidebar - Property Panel */}
      <div className="relative flex-shrink-0">
        <AnimatePresence mode="wait" initial={false}>
          {showPropertyPanel && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
              className="h-full border-l border-slate-800 bg-slate-900 overflow-hidden"
            >
              <div className="w-[360px] h-full">
                <PropertyPanel />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle Button for Property Panel */}
        <button
          onClick={() => setShowPropertyPanel(!showPropertyPanel)}
          className={`
            absolute top-1/2 -translate-y-1/2 -left-6
            flex items-center justify-center
            w-6 h-16 rounded-l-lg
            bg-slate-800 hover:bg-slate-700 border border-r-0 border-slate-700
            text-slate-400 hover:text-white
            transition-colors duration-150
            shadow-lg z-10
          `}
        >
          <ChevronRight 
            className={`h-4 w-4 transition-transform duration-150 ${showPropertyPanel ? 'rotate-0' : 'rotate-180'}`} 
          />
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const Automations: React.FC = () => {
  return (
    <ReactFlowProvider>
      <FlowCanvas />
    </ReactFlowProvider>
  );
};

export default Automations;
