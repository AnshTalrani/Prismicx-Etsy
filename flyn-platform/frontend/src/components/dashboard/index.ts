// Dashboard components barrel export

// Layout
export { DashboardLayout } from "./DashboardLayout";

// Layer 1: KPI Strip
export { KPIStrip } from "./KPIStrip";
export type { KPI } from "./KPIStrip";

// Layer 2: Action Bar
export { ActionBar } from "./ActionBar";
export type { ActionItem } from "./ActionBar";

// Layer 3: Data Tables
export { EnhancedDataTable } from "./EnhancedDataTable";
export type { TableColumn, SavedView, BulkAction } from "./EnhancedDataTable";
export { DataTable, renderStatusBadge } from "./DataTable";
export type { Column, DataTableProps } from "./DataTable";

// Layer 4: Analytics
export { AnalyticsPanel } from "./AnalyticsPanel";
export { SimpleBarChart, ProgressRing } from "./SimpleChart";

// Layer 5: AI Insights
export { AIInsightPanel } from "./AIInsightPanel";
export type { AIInsight } from "./AIInsightPanel";

// Layer 6: Activity & System Feed
export { SystemFeed } from "./SystemFeed";
export type { SystemEvent } from "./SystemFeed";
export { ActivityFeed } from "./ActivityFeed";
export type { Activity } from "./ActivityFeed";

// Supporting Components
export { StatCard, FeaturedStat } from "./StatCard";
export { TeamMemberCard, TeamList } from "./TeamMemberCard";
export { NoticeCard, NoticeList } from "./NoticeCard";
export { ContactCard, ContactInfoPanel } from "./ContactCard";

// Configuration
export { moduleRegistry, getModuleConfig } from "./moduleConfig";
export type { ModuleConfig } from "./moduleConfig";
