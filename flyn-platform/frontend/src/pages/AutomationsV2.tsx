/**
 * Automations Page - Visual Workflow Builder
 * -------------------------------------------
 * Professional dark-themed workflow builder with inline node configuration.
 * Clean, subtle, and enterprise-ready design.
 */

import { useCallback, useRef, DragEvent, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useReactFlow,
  BackgroundVariant,
  Node,
  Edge,
  type NodeTypes,
  type EdgeTypes,
} from "@xyflow/react";
import { useTheme } from "next-themes";
import "@xyflow/react/dist/style.css";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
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
  Settings2,
  FolderOpen,
  FileJson2,
} from "lucide-react";

// Schema & Store
import { NODE_SCHEMAS, getNodeSchemasByCategory, CATEGORY_LABELS, NodeSchema } from "@/config/nodeSchemas";
import { NODE_TYPE_COLORS, getNodeColor } from "@/config/nodeColors";
import { useFlowStore, FlowNode } from "@/hooks/useFlowStore";
import { useExecutionStore } from "@/hooks/useExecutionStore";
import { useTestRunStore } from "@/hooks/useTestRunStore";

// App Sidebar
import AppSidebar from "@/components/AppSidebar";

// Node Components
import { nodeTypes } from "@/nodes";

// Edge Components
import { edgeTypes } from "@/edges";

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
  // ── Triggers
  trigger:       { accent: 'border-l-emerald-500', icon: 'text-emerald-400' },
  inbox_trigger: { accent: 'border-l-sky-500',     icon: 'text-sky-400' },

  // ── Actions
  action:      { accent: 'border-l-violet-500',  icon: 'text-violet-400' },
  send_reply:  { accent: 'border-l-teal-500',    icon: 'text-teal-400' },
  vapi:        { accent: 'border-l-purple-700',  icon: 'text-purple-400' },
  webrtc:      { accent: 'border-l-sky-600',     icon: 'text-sky-400' },

  // ── Logic & Flow
  wait:        { accent: 'border-l-blue-500',    icon: 'text-blue-400' },
  decision:    { accent: 'border-l-amber-500',   icon: 'text-amber-400' },
  approval:    { accent: 'border-l-indigo-500',  icon: 'text-indigo-400' },
  iterator:    { accent: 'border-l-orange-500',  icon: 'text-orange-400' },
  split:       { accent: 'border-l-fuchsia-500', icon: 'text-fuchsia-400' },
  join:        { accent: 'border-l-fuchsia-700', icon: 'text-fuchsia-400' },
  end:         { accent: 'border-l-red-500',     icon: 'text-red-400' },

  // ── AI & Intelligence
  ai_decision: { accent: 'border-l-pink-500',    icon: 'text-pink-400' },
  ai_action:   { accent: 'border-l-purple-500',  icon: 'text-purple-400' },
  ai_router:   { accent: 'border-l-rose-600',    icon: 'text-rose-400' },

  // ── Data & Integration
  query_records: { accent: 'border-l-cyan-500',   icon: 'text-cyan-400' },
  mongodb:       { accent: 'border-l-green-500',  icon: 'text-green-400' },
  postgresql:    { accent: 'border-l-blue-700',   icon: 'text-blue-400' },
  mysql:         { accent: 'border-l-orange-400', icon: 'text-orange-300' },
  merge:         { accent: 'border-l-teal-400',   icon: 'text-teal-300' },

  // ── Plugins
  crm:        { accent: 'border-l-violet-700',   icon: 'text-violet-400' },
  hr:         { accent: 'border-l-yellow-500',   icon: 'text-yellow-400' },
  church:     { accent: 'border-l-pink-600',     icon: 'text-pink-400' },
  freelancer: { accent: 'border-l-teal-600',     icon: 'text-teal-400' },
  coaches:    { accent: 'border-l-violet-500',   icon: 'text-violet-400' },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

// ============================================================================
// NODE PALETTE ITEM
// ============================================================================

interface NodePaletteItemProps {
  schema: NodeSchema;
}

const NodePaletteItem: React.FC<NodePaletteItemProps> = ({ schema }) => {
  const IconComponent = schema.iconComponent;
  const colors = PALETTE_COLORS[schema.type] || {
    accent: 'border-l-muted-foreground',
    icon: 'text-muted-foreground',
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
            bg-secondary/60 border-l-4 ${colors.accent}
            cursor-grab active:cursor-grabbing 
            hover:bg-secondary transition-all duration-150
            hover:translate-x-0.5 group
          `}
        >
          <IconComponent className={`h-4 w-4 ${colors.icon} transition-transform group-hover:scale-110`} />
          <span className="text-sm font-medium text-foreground/80">{schema.label}</span>
        </div>
      </TooltipTrigger>
      <TooltipContent
        side="right"
        sideOffset={8}
        className="max-w-[280px] bg-popover border-border shadow-xl"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <IconComponent className={`h-4 w-4 ${colors.icon}`} />
            <span className="font-semibold text-popover-foreground">{schema.label}</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {schema.description}
          </p>
          <div className="pt-1 border-t border-border/50">
            <span className="text-[10px] text-muted-foreground/60 uppercase tracking-wider">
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
  const { t } = useTranslation();

  return (
    <div className="h-full flex flex-col bg-card border-r border-border">
      {/* Palette Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-foreground/80">{t("automations.components")}</h3>
        </div>
        <p className="text-xs text-muted-foreground/60 mt-1">{t("automations.dragToCanvas")}</p>
      </div>

      {/* Palette Items */}
      <div
        className="flex-1 overflow-y-auto p-3 space-y-4 custom-scrollbar"
        onWheel={(e) => e.stopPropagation()}
      >
        {Object.entries(schemasByCategory).map(([category, schemas]) => (
          schemas.length > 0 && (
            <div key={category}>
              <p className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider mb-2 px-1">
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
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Theme
  const { resolvedTheme } = useTheme();

  // Navigation hover state
  const [showNav, setShowNav] = useState(false);

  // Right sidebar state (starts closed, opens when node selected)
  const [showPropertyPanel, setShowPropertyPanel] = useState(false);
  const [panelWidth, setPanelWidth] = useState(360);
  const isResizingRef = useRef(false);
  const [isResizingPanel, setIsResizingPanel] = useState(false);
  const resizeStartXRef = useRef(0);
  const resizeStartWidthRef = useRef(360);

  // Resize handlers for right sidebar
  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    setIsResizingPanel(true);
    resizeStartXRef.current = e.clientX;
    resizeStartWidthRef.current = panelWidth;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [panelWidth]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isResizingRef.current) return;
      const delta = resizeStartXRef.current - e.clientX;
      const newWidth = Math.min(700, Math.max(280, resizeStartWidthRef.current + delta));
      setPanelWidth(newWidth);
    };
    const onMouseUp = () => {
      if (!isResizingRef.current) return;
      isResizingRef.current = false;
      setIsResizingPanel(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  // Trigger data dialog state
  const [showTriggerDialog, setShowTriggerDialog] = useState(false);
  const [triggerDataInput, setTriggerDataInput] = useState('{\n  \n}');
  const [triggerDataError, setTriggerDataError] = useState<string | null>(null);
  const [pendingWorkflow, setPendingWorkflow] = useState<CompileResult | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  // Import JSON dialog state
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  // Store actions
  const nodes = useFlowStore((state) => state.nodes);
  const edges = useFlowStore((state) => state.edges);
  const setNodes = useFlowStore((state) => state.setNodes);
  const loadFlow = useFlowStore((state) => state.loadFlow);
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

      // Build default config from schema fields so required fields
      // with defaults (e.g. operation: 'find') are pre-populated
      const defaultConfig: Record<string, unknown> = {};
      if (schema.fields) {
        for (const field of schema.fields) {
          if (field.default !== undefined) {
            defaultConfig[field.name] = field.default;
          }
        }
      }

      const newNode: FlowNode = {
        id: `node_${Date.now()}`,
        type: nodeType === "decision" ? "decision" : "generic",
        position,
        data: {
          label: schema.label,
          nodeType: nodeType,
          schema: schema,
          config: defaultConfig,
        },
      };

      addNode(newNode);
      setSelectedNode(newNode.id);

      toast({
        title: t("automations.nodeAdded"),
        description: t("automations.nodeAddedDesc", { label: schema.label }),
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

  // ---------------------------------------------------------------------------
  // IMPORT FLOW HELPERS
  // ---------------------------------------------------------------------------

  /**
   * Convert raw compiled_nodes (from JSON or example constant) into FlowNodes
   * that the visual builder understands, then load into the store.
   */
  const loadFlowFromData = useCallback(
    (
      rawNodes: unknown[],
      rawEdges: unknown[],
    ) => {
      // Decision / AI-decision nodes use DecisionNode which has explicit
      // source handles id="true" and id="false". All others use GenericNodeV2
      // which has only one source handle id="source".
      const DECISION_TYPES = new Set(['decision', 'ai_decision']);

      const flowNodes: FlowNode[] = rawNodes
        .map((node) => (isRecord(node) ? node : null))
        .filter((node): node is Record<string, unknown> => Boolean(node))
        .map((n) => {
        const id = typeof n.id === 'string' ? n.id : String(n.id ?? '');
        const type = typeof n.type === 'string' ? n.type : String(n.type ?? 'action');
        const name = typeof n.name === 'string' ? n.name : String(n.name ?? type);
        const config = isRecord(n.config) ? (n.config as Record<string, unknown>) : {};
        const pos = isRecord(n.position) ? n.position : {};
        const position = {
          x: typeof pos.x === 'number' ? pos.x : 0,
          y: typeof pos.y === 'number' ? pos.y : 0,
        };

        const schema = NODE_SCHEMAS[type] ?? NODE_SCHEMAS['action'];

        // When importing from a flow JSON that uses entityData (e.g. seed flows),
        // unpack it into op_fields so the PropertyPanel form shows values correctly.
        // entityData remains in config so the executor can still read it via template interpolation.
        let importedConfig: Record<string, unknown> = { ...config };
        if (
          importedConfig.entityData &&
          typeof importedConfig.entityData === 'string' &&
          !importedConfig.op_fields &&
          ['hr', 'church', 'coaches', 'freelancer'].includes(type)
        ) {
          try {
            importedConfig = { ...importedConfig, op_fields: JSON.parse(importedConfig.entityData as string) };
          } catch { /* malformed entityData — leave as-is */ }
        }

        return {
            id,
            type: DECISION_TYPES.has(type) ? 'decision' : 'generic',
            position,
            data: {
              label: name,
              nodeType: type,
              schema,
              config: importedConfig,
            },
          } as FlowNode;
      });

      // Build lookups for edge mapping
      const nodeIdSet = new Set(flowNodes.map((n) => n.id));
      // Track which source nodes are decision nodes so we can preserve their handles
      const decisionNodeIds = new Set(
        flowNodes.filter((n) => n.type === 'decision').map((n) => n.id),
      );
      // Map node id → nodeType for edge coloring
      const nodeTypeMap = new Map(
        flowNodes.map((n) => [n.id, n.data.nodeType ?? '']),
      );

      const flowEdges: Edge[] = rawEdges
        .map((edge) => (isRecord(edge) ? edge : null))
        .filter((edge): edge is Record<string, unknown> => Boolean(edge))
        // Drop edges whose source or target node is missing
        .filter((e) => typeof e.source === 'string' && typeof e.target === 'string' && nodeIdSet.has(e.source) && nodeIdSet.has(e.target))
        .map((e, idx) => {
          // React Flow matches edges to handles by the handle's `id` prop.
          //
          // • DecisionNode has explicit handles id="true" and id="false" →
          //   we MUST preserve sourceHandle so edges bind to the correct dot.
          //
          // • GenericNodeV2 only has ONE source handle id="source".
          //   Any non-null sourceHandle won't match, so React Flow silently
          //   drops the connection. Fix: set sourceHandle to null so it binds
          //   to the single real handle, and store the logical value in
          //   edge.data.conditionHandle for the compile → backend step.
          const source = String(e.source);
          const target = String(e.target);
          const isFromDecisionNode = decisionNodeIds.has(source);
          const rawHandle = typeof e.sourceHandle === 'string' ? e.sourceHandle : null;

          // Normalise incoming handle names to the canonical "true"/"false" that
          // DecisionNode uses. Legacy JSONs may use "cond_positive"/"cond_negative".
          let visualHandle: string | null = null;
          let logicalHandle: string | null = rawHandle;

          if (isFromDecisionNode) {
            const normalised =
              rawHandle === 'true' || rawHandle === 'cond_positive' ? 'true'
              : rawHandle === 'false' || rawHandle === 'cond_negative' ? 'false'
              : rawHandle;           // keep whatever was set for custom handles
            visualHandle = normalised;
            logicalHandle = normalised;
          }

          const srcNodeType = nodeTypeMap.get(source) ?? '';
          const srcEdgeColor = getNodeColor(srcNodeType);

          return {
            id: typeof e.id === 'string' ? e.id : `imported_edge_${idx}`,
            source,
            target,
            sourceHandle: visualHandle,   // null for generic nodes, "true"/"false" for decision nodes
            targetHandle: null,
            type: 'colored',
            style: { stroke: srcEdgeColor, strokeWidth: 2 },
            data: {
              // Preserved for the compile → backend JSON step
              conditionHandle: logicalHandle,
              // Used by ColoredEdge to derive its gradient / glow color
              sourceNodeType: srcNodeType,
            },
          };
        });

      // Deduplicate by id (keep last occurrence wins, preserving all unique connections)
      const edgeMap = new Map<string, typeof flowEdges[number]>();
      for (const edge of flowEdges) {
        edgeMap.set(edge.id, edge);
      }

      // Single atomic update — prevents React Flow firing spurious onEdgesChange
      // "remove" events between a setNodes + setEdges two-step, which was
      // silently dropping multi-outgoing edges on import.
      loadFlow(flowNodes, Array.from(edgeMap.values()));
    },
    [loadFlow],
  );

  /** Parse and load from user-pasted JSON */
  const handleImportJson = useCallback(() => {
    setImportError(null);
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(importJson);
    } catch (e) {
      setImportError(`Invalid JSON: ${(e as Error).message}`);
      return;
    }

    // Accept both compiled workflow format (compiled_nodes) and raw {nodes, edges}
    const compiledNodes = isRecord(parsed) ? parsed.compiled_nodes : undefined;
    const nodes = isRecord(parsed) ? parsed.nodes : undefined;
    const compiledEdges = isRecord(parsed) ? parsed.compiled_edges : undefined;
    const edges = isRecord(parsed) ? parsed.edges : undefined;

    const rawNodes = Array.isArray(compiledNodes) ? compiledNodes : Array.isArray(nodes) ? nodes : [];
    const rawEdges = Array.isArray(compiledEdges) ? compiledEdges : Array.isArray(edges) ? edges : [];

    if (!Array.isArray(rawNodes) || rawNodes.length === 0) {
      setImportError('No nodes found. Expected `compiled_nodes` or `nodes` array.');
      return;
    }

    loadFlowFromData(rawNodes, rawEdges);
    setShowImportDialog(false);
    setImportJson('');
    toast({
      title: `✅ Flow imported`,
      description: `${rawNodes.length} nodes, ${rawEdges.length} edges loaded.`,
    });
  }, [importJson, loadFlowFromData, toast]);

  // Handle save
  const handleSave = useCallback(() => {
    const result: CompileResult = compileAndValidate(nodes, edges);

    if (!result.success) {
      toast({
        variant: "destructive",
        title: t("automations.validationFailed"),
        description: result.validation.errors.join("\n"),
      });
      return;
    }

    toast({
      title: t("automations.workflowSaved"),
      description: t("automations.nodesSaved", { count: result.workflow?.metadata.node_count }),
    });

    console.log("Compiled Workflow:", JSON.stringify(result.workflow, null, 2));
    setDirty(false);
  }, [nodes, edges, toast, setDirty]);

  // Handle publish - opens trigger data dialog first
  const handlePublish = useCallback(async () => {
    const result: CompileResult = compileAndValidate(nodes, edges);

    if (!result.success || !result.workflow) {
      toast({
        variant: "destructive",
        title: t("automations.cannotPublish"),
        description: result.validation.errors.join("\n"),
      });
      return;
    }

    // Store the compiled workflow and open the dialog
    setPendingWorkflow(result);
    setTriggerDataError(null);
    setShowTriggerDialog(true);
  }, [nodes, edges, toast]);

  // Execute workflow with trigger data from dialog
  const handleExecuteWithData = useCallback(async () => {
    if (!pendingWorkflow?.workflow) return;

    // Parse trigger data JSON
    let triggerData: Record<string, unknown> = {};
    const trimmed = triggerDataInput.trim();
    if (trimmed && trimmed !== '{}') {
      try {
        triggerData = JSON.parse(trimmed);
        if (typeof triggerData !== 'object' || Array.isArray(triggerData)) {
          setTriggerDataError('Must be a JSON object like {"key": "value"}');
          return;
        }
      } catch (e) {
        setTriggerDataError(`Invalid JSON: ${(e as Error).message}`);
        return;
      }
    }

    setIsPublishing(true);
    try {
      const response = await orchestratorService.executeWorkflow(
        pendingWorkflow.workflow,
        triggerData
      );
      toast({
        title: t("automations.publishedSuccessfully"),
        description: `Redirecting to Execution Viewer…`,
      });
      setDirty(false);
      setShowTriggerDialog(false);
      setTriggerDataInput('{\n  \n}');
      // Navigate to the execution viewer with the run ID
      navigate(`/execution-viewer?runId=${response.workflowRunId}`);
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("automations.publishFailed"),
        description: (error as Error).message,
      });
    } finally {
      setIsPublishing(false);
    }
  }, [pendingWorkflow, triggerDataInput, toast, setDirty]);

  // Handle test run — executes flow against real backend
  const handleTestRun = useCallback(async () => {
    if (nodes.length === 0) {
      toast({
        variant: "destructive",
        title: t("automations.noNodes"),
        description: t("automations.addNodesToTest"),
      });
      return;
    }

    // If already running, stop the old mock simulation & test run state
    if (isExecutionRunning) {
      stopSimulation();
      resetExecution();
      useTestRunStore.getState().clearTestData();
      toast({ title: t("automations.testStopped") });
      return;
    }

    // 1. Compile & validate
    const compiledResult = compileAndValidate(nodes, edges);
    console.log("═══════════════════════════════════════════════════════════");
    console.log("🚀 WORKFLOW TEST RUN — executing against real backend");
    console.log("═══════════════════════════════════════════════════════════");
    console.log(JSON.stringify(compiledResult.workflow, null, 2));

    if (!compiledResult.success || !compiledResult.workflow) {
      toast({
        variant: "destructive",
        title: "Validation Errors",
        description: compiledResult.validation.errors.join(", ") || "Workflow compilation failed",
      });
      return;
    }

    // 2. Prepare stores
    const testStore = useTestRunStore.getState();
    testStore.startTestRun();
    testStore.initNodeStatuses(nodes.map((n) => n.id));

    // Also start the execution store so GenericNodeV2 can show status rings
    startSimulation(nodes);

    toast({
      title: t("automations.testRunning"),
      description: t("automations.watchNodes"),
    });

    try {
      // 3. Call the backend orchestrator
      const response = await orchestratorService.executeWorkflow(
        compiledResult.workflow,
        {} // no trigger data for test runs
      );

      console.log("✅ Test run completed:", response);

      // 4. Extract per-node outputs from the response
      const nodeOutputs: Record<string, unknown> = {};
      if (response.context?.nodeOutputs) {
        // Backend keyed by node IDs used in the compiled workflow.
        // Map them back so our store has frontend node IDs as keys.
        for (const [key, value] of Object.entries(response.context.nodeOutputs)) {
          nodeOutputs[key] = value;
        }
      }

      // 5. Persist in test run store
      testStore.setTestResults(response.workflowRunId, nodeOutputs);

      // 6. Update execution store so node rings turn green
      stopSimulation();
      Object.keys(nodeOutputs).forEach((nodeId) => {
        useExecutionStore.getState().nodeStatuses[nodeId] = 'completed';
      });

      toast({
        title: "✅ Test Completed",
        description: `${Object.keys(nodeOutputs).length} node(s) returned data. Variable picker is now populated.`,
      });
    } catch (error) {
      console.error("❌ Test run failed:", error);
      testStore.setTestFailed((error as Error).message);
      stopSimulation();

      toast({
        variant: "destructive",
        title: "Test Failed",
        description: (error as Error).message,
      });
    }
  }, [nodes, edges, isExecutionRunning, startSimulation, stopSimulation, resetExecution, toast]);

  return (
    <div className="h-screen flex bg-background relative overflow-hidden">
      {/* Hover Navigation Sidebar */}
      <HoverNav isVisible={showNav} onClose={() => setShowNav(false)} />

      {/* Left Edge Hover Trigger Zone */}
      <div
        className="fixed left-0 top-0 w-2 h-full z-40 cursor-pointer"
        onMouseEnter={() => setShowNav(true)}
      >
        {/* Visual indicator line */}
        <div className="h-full w-0.5 bg-gradient-to-b from-primary/0 via-primary/30 to-primary/0 opacity-0 hover:opacity-100 transition-opacity" />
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
          className="h-14 bg-card border-b border-border flex items-center justify-between px-4"
        >
          {/* Left - Title */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30">
              <Workflow className="h-5 w-5 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-foreground">{t("automations.workflowBuilder")}</h1>
                {isDirty && (
                  <Badge variant="secondary" className="text-[10px] bg-amber-500/20 text-amber-400 border-amber-500/30">
                    {t("automations.unsaved")}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{t("automations.visualDesigner")}</p>
            </div>
          </div>

          {/* Center - Stats */}
          <div className="hidden md:flex items-center gap-6">
            <div className="text-center">
              <p className="text-lg font-semibold text-foreground">{nodes.length}</p>
              <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider">{t("automations.nodes")}</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="text-center">
              <p className="text-lg font-semibold text-foreground">{edges.length}</p>
              <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider">{t("automations.connections")}</p>
            </div>
          </div>

          {/* Right - Actions */}
          <div className="flex items-center gap-2">
            {/* Import JSON button */}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => { setImportJson(''); setImportError(null); setShowImportDialog(true); }}
              title="Import a flow from JSON"
              className="h-9 px-3 gap-2 bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
            >
              <FolderOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Import</span>
            </Button>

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
                  <span className="hidden sm:inline">{t("automations.stop")}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span className="hidden sm:inline">{t("automations.test")}</span>
                </>
              )}
            </Button>

            {/* Save Button */}
            <Button
              size="sm"
              variant="ghost"
              onClick={handleSave}
              className="h-9 px-3 gap-2 bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
            >
              <Save className="h-4 w-4" />
              <span className="hidden sm:inline">{t("common.save")}</span>
            </Button>

            {/* Publish Button */}
            <Button
              size="sm"
              onClick={handlePublish}
              className="h-9 px-4 gap-2 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white border-0"
            >
              <Rocket className="h-4 w-4" />
              <span className="hidden sm:inline">{t("automations.publish")}</span>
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
            nodeTypes={nodeTypes as unknown as NodeTypes}
            edgeTypes={edgeTypes as unknown as EdgeTypes}
            fitView
            deleteKeyCode={["Backspace", "Delete"]}
            proOptions={{ hideAttribution: true }}
            colorMode={resolvedTheme === 'light' ? 'light' : 'dark'}
            className="bg-background"
            defaultEdgeOptions={{
              style: { stroke: 'hsl(var(--border))', strokeWidth: 2 },
              type: 'colored',
            }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              color="hsl(var(--border))"
              gap={24}
              size={1.5}
              className="bg-background"
            />
            <Controls
              className="react-flow-controls-dark"
            />
            <MiniMap
              className="!bg-card !border-border !rounded-lg"
              maskColor="rgba(15, 23, 42, 0.8)"
              nodeColor={(node) => {
                const nodeType = (node.data as { nodeType?: string })?.nodeType;
                return NODE_TYPE_COLORS[nodeType || ''] || "#64748b";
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
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 flex items-center justify-center">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-medium text-muted-foreground mb-2">{t("automations.startBuilding")}</h3>
                <p className="text-sm text-muted-foreground/60 max-w-xs">
                  {t("automations.startBuildingDesc")}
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
              animate={{ width: panelWidth, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={isResizingPanel ? { duration: 0 } : { duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
              className="relative h-full border-l border-border bg-card overflow-hidden"
              style={{ width: panelWidth }}
            >
              {/* Drag-to-resize handle on left edge */}
              <div
                onMouseDown={handleResizeMouseDown}
                className="absolute left-0 top-0 w-1 h-full cursor-col-resize z-20 hover:bg-primary/40 transition-colors duration-150"
              />
              <div className="h-full" style={{ width: panelWidth }}>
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
            bg-secondary hover:bg-secondary/80 border border-r-0 border-border
            text-muted-foreground hover:text-foreground
            transition-colors duration-150
            shadow-lg z-10
          `}
        >
          <ChevronRight
            className={`h-4 w-4 transition-transform duration-150 ${showPropertyPanel ? 'rotate-0' : 'rotate-180'}`}
          />
        </button>
      </div>

      {/* Trigger Data Input Dialog */}
      <Dialog open={showTriggerDialog} onOpenChange={setShowTriggerDialog}>
        <DialogContent className="sm:max-w-[520px] bg-card border-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Rocket className="h-5 w-5 text-primary" />
              Run Workflow with Input Data
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Enter the trigger data as JSON. This is the data your workflow will receive
              (e.g., lead info, form data, webhook payload).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Textarea
              value={triggerDataInput}
              onChange={(e) => {
                setTriggerDataInput(e.target.value);
                setTriggerDataError(null);
              }}
              placeholder={'{\n  "lead_name": "Tushar",\n  "lead_score": 75,\n  "email": "tushar@example.com"\n}'}
              className="font-mono text-sm min-h-[200px] bg-background border-border"
              spellCheck={false}
            />
            {triggerDataError && (
              <p className="text-sm text-red-400 flex items-center gap-1">
                ⚠️ {triggerDataError}
              </p>
            )}
            <div className="bg-secondary/50 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground/70">💡 Tips:</p>
              <p>• Access in Decision nodes as: <code className="text-primary">trigger.data.lead_score</code></p>
              <p>• Leave empty <code className="text-primary">{'{}'}</code> to run without input data</p>
              <p>• Email actions are mocked (logged, not actually sent)</p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="ghost"
              onClick={() => setShowTriggerDialog(false)}
              className="text-muted-foreground"
            >
              Cancel
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setTriggerDataInput('{\n  \n}');
                setTriggerDataError(null);
              }}
              className="text-muted-foreground"
            >
              Clear
            </Button>
            <Button
              onClick={handleExecuteWithData}
              disabled={isPublishing}
              className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white"
            >
              {isPublishing ? (
                <>
                  <Sparkles className="h-4 w-4 animate-spin mr-2" />
                  Executing...
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4 mr-2" />
                  Execute Workflow
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Import JSON Dialog ─────────────────────────────────────────────── */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="sm:max-w-[600px] bg-card border-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileJson2 className="h-5 w-5 text-primary" />
              Import Flow from JSON
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Paste a compiled workflow JSON. Accepts both{' '}
              <code className="text-primary/80">compiled_nodes</code> /{' '}
              <code className="text-primary/80">compiled_edges</code> (backend format)
              or <code className="text-primary/80">nodes</code> /{' '}
              <code className="text-primary/80">edges</code> (builder format).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Textarea
              value={importJson}
              onChange={(e) => { setImportJson(e.target.value); setImportError(null); }}
              placeholder={'{ "compiled_nodes": [...], "compiled_edges": [...] }'}
              className="font-mono text-xs min-h-[260px] bg-background border-border"
              spellCheck={false}
              onWheel={(e) => e.stopPropagation()}
            />
            {importError && (
              <p className="text-sm text-red-400 flex items-center gap-1">⚠️ {importError}</p>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setShowImportDialog(false)} className="text-muted-foreground">
              Cancel
            </Button>
            <Button
              onClick={handleImportJson}
              disabled={!importJson.trim()}
              className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white"
            >
              <FolderOpen className="h-4 w-4 mr-2" />
              Import Flow
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
