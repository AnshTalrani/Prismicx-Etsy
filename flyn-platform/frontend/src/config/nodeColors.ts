/**
 * Node Color Configuration
 * -------------------------
 * Centralized color mapping for node types.
 * Used for edges, minimap, and node styling.
 */

// Hex color values for each node type
export const NODE_TYPE_COLORS: Record<string, string> = {
  trigger: '#10b981',      // Emerald
  action: '#8b5cf6',       // Violet
  wait: '#3b82f6',         // Blue
  decision: '#f59e0b',     // Amber
  ai_decision: '#ec4899',  // Pink
  ai_action: '#a855f7',    // Purple
  approval: '#6366f1',     // Indigo
  query_records: '#06b6d4', // Cyan
  iterator: '#f97316',     // Orange
  merge: '#14b8a6',        // Teal
  postgresql: '#336791',   // PG Blue
  mysql: '#f29111',        // MySQL Orange
  mongodb: '#00ed64',      // Mongo Green
  crm: '#6f42c1',          // Purple
  vapi: '#5b21b6',         // Deep Purple (Vapi)
  webrtc: '#0ea5e9',       // Sky Blue (WebRTC)
  hr: '#f59e0b',            // Amber (HR)
  church: '#ec4899',        // Pink (Church)
  freelancer: '#14b8a6',    // Teal (Freelancer)
  coaches: '#8b5cf6',       // Violet (Coaches)
};

// Default color for unknown node types
export const DEFAULT_NODE_COLOR = '#64748b'; // Slate

/**
 * Get the hex color for a given node type
 */
export const getNodeColor = (nodeType: string): string => {
  return NODE_TYPE_COLORS[nodeType] || DEFAULT_NODE_COLOR;
};

/**
 * Get a lighter/darker shade for gradients and hover states
 */
export const getNodeColorShade = (nodeType: string, opacity: number = 0.5): string => {
  const color = getNodeColor(nodeType);
  return `${color}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`;
};
