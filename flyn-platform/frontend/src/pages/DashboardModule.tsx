import { useState } from "react";
import { useParams } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import {
  DashboardLayout,
  KPIStrip,
  ActionBar,
  EnhancedDataTable,
  AnalyticsPanel,
  AIInsightPanel,
  SystemFeed,
  getModuleConfig,
  renderStatusBadge,
} from "@/components/dashboard";

/**
 * DashboardModule - Unified 6-Layer Dashboard Structure
 * 
 * All modules inherit the same layout automatically:
 * 1. Header KPI Strip (3-6 KPIs)
 * 2. Primary Action Bar (1 primary, up to 2 secondary, grouped AI actions)
 * 3. Core Operational Table (sortable, filterable, bulk actions, saved views)
 * 4. Contextual Analytics (3-5 charts, time-range selector)
 * 5. AI Insight Panel (collapsible, non-intrusive)
 * 6. Activity & System Feed (chronological, human-readable)
 */
const DashboardModule = () => {
  const { module } = useParams<{ module: string }>();
  const moduleKey = module || "crm";
  const config = getModuleConfig(moduleKey);

  const [searchValue, setSearchValue] = useState("");

  // Add status badge renderer to columns
  const columnsWithRenderer = config.columns.map((col) => {
    if (col.key === "status") {
      return {
        ...col,
        render: (value: string) => renderStatusBadge(value),
      };
    }
    return col;
  });

  // Filter table data based on search
  const filteredData = config.tableData.filter((row) => {
    if (!searchValue) return true;
    const searchLower = searchValue.toLowerCase();
    return Object.values(row).some(
      (value) =>
        typeof value === "string" && value.toLowerCase().includes(searchLower)
    );
  });

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto">
        <DashboardLayout
          // Layer 1: KPI Strip
          kpiStrip={<KPIStrip kpis={config.kpis} />}
          // Layer 2: Action Bar
          actionBar={
            <ActionBar
              title={config.title}
              description={config.description}
              primaryAction={config.primaryAction}
              secondaryActions={config.secondaryActions}
              aiActions={config.aiActions}
              searchValue={searchValue}
              onSearchChange={setSearchValue}
              searchPlaceholder={`Search ${config.title.toLowerCase()}...`}
            />
          }
          // Layer 3: Core Operational Table
          mainContent={
            <EnhancedDataTable
              title={config.tableTitle}
              columns={columnsWithRenderer}
              data={filteredData}
              selectable
              bulkActions={[
                { id: "export", label: "Export", onClick: (ids) => console.log("Export:", ids) },
                { id: "delete", label: "Delete", onClick: (ids) => console.log("Delete:", ids), variant: "destructive" },
              ]}
              savedViews={[
                { id: "all", name: "All" },
                { id: "active", name: "Active" },
                { id: "pending", name: "Pending" },
              ]}
              currentView="all"
            />
          }
          // Layer 4: Analytics Panel
          analytics={
            config.analytics && config.analytics.length > 0 ? (
              <AnalyticsPanel charts={config.analytics} />
            ) : undefined
          }
          // Layer 5: AI Insights
          aiInsights={
            config.aiInsights && config.aiInsights.length > 0 ? (
              <AIInsightPanel insights={config.aiInsights} />
            ) : undefined
          }
          // Layer 6: System Feed
          activityFeed={
            config.systemEvents && config.systemEvents.length > 0 ? (
              <SystemFeed events={config.systemEvents} />
            ) : undefined
          }
        />
      </div>
    </AppLayout>
  );
};

export default DashboardModule;
