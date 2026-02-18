import { useState } from "react";
import { useTranslation } from "react-i18next";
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
import CRMDashboard from "./CRMDashboard";

/**
 * DashboardModule - Unified 6-Layer Dashboard Structure
 * 
 * All modules inherit the same layout automatically.
 * Plugin modules (like CRM) can override with custom dashboards.
 */
const DashboardModule = () => {
  const { module } = useParams<{ module: string }>();
  const moduleKey = module || "crm";

  // CRM has its own custom full-page dashboard
  if (moduleKey === "crm") {
    return <CRMDashboard />;
  }

  const { t } = useTranslation();
  const config = getModuleConfig(moduleKey, t);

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
      <div className="max-w-6xl mx-auto">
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
              searchPlaceholder={t("dashboardModule.searchPlaceholder", { title: config.title.toLowerCase() })}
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
                { id: "export", label: t("common.export"), onClick: (ids) => console.log("Export:", ids) },
                { id: "delete", label: t("common.delete"), onClick: (ids) => console.log("Delete:", ids), variant: "destructive" },
              ]}
              savedViews={[
                { id: "all", name: t("common.all") },
                { id: "active", name: t("common.active") },
                { id: "pending", name: t("common.pending") },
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
