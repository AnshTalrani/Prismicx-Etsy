import { useState, useEffect, useCallback } from "react";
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
import { hrService } from "@/services/hr.service";
import { churchService } from "@/services/church.service";
import { coachesService } from "@/services/coaches.service";
import { freelancerService } from "@/services/freelancer.service";

/** How often to re-fetch live data from the backend (ms) */
const POLL_INTERVAL = 15_000;

/** Fetch table rows for the given module key from the NestJS backend */
async function fetchModuleRows(moduleKey: string): Promise<any[] | null> {
  try {
    switch (moduleKey) {
      case "hr":        return await hrService.getEmployees({ limit: 200 });
      case "church":    return await churchService.getMembers({ limit: 200 });
      case "coaches":   return await coachesService.getClients({ limit: 200 });
      case "freelancers": return await freelancerService.getProjects({ limit: 200 });
      default:          return null;  // no live data for other modules
    }
  } catch {
    return null;
  }
}

/**
 * DashboardModule - Unified 6-Layer Dashboard Structure
 * 
 * All modules inherit the same layout automatically.
 * Plugin modules (like CRM) can override with custom dashboards.
 * HR / Church / Coaches / Freelancer data is live-polled from NocoBase via the backend.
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
  const [liveRows, setLiveRows] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshData = useCallback(async () => {
    const rows = await fetchModuleRows(moduleKey);
    if (rows !== null) setLiveRows(rows);
  }, [moduleKey]);

  // Initial fetch + polling
  useEffect(() => {
    setLiveRows(null); // reset when module changes
    setLoading(true);
    fetchModuleRows(moduleKey).then((rows) => {
      if (rows !== null) setLiveRows(rows);
      setLoading(false);
    });
    const id = setInterval(refreshData, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [moduleKey, refreshData]);

  // Use live rows when available, otherwise fall back to static demo data
  const activeTableData = liveRows ?? config.tableData;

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
  const filteredData = activeTableData.filter((row) => {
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
          // Layer 3: Core Operational Table (live data from NocoBase via backend)
          mainContent={
            <EnhancedDataTable
              title={loading ? `${config.tableTitle ?? ''} (loading…)` : (liveRows ? `${config.tableTitle ?? ''} · live` : config.tableTitle)}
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
