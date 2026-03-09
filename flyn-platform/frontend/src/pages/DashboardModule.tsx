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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** How often to re-fetch live data from the backend (ms) */
const POLL_INTERVAL = 15_000;

/** Fetch table rows for the given module key from the NestJS backend */
async function fetchModuleRows(moduleKey: string): Promise<unknown[] | null> {
  try {
    switch (moduleKey) {
      case "hr":        return await hrService.getEmployees({ limit: 200 });
      case "church":    return await churchService.getMembers({ limit: 200 });
      case "coaches":   return await coachesService.getClients({ limit: 200 });
      case "freelancer": return await freelancerService.getProjects({ limit: 200 });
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

  const isCrm = moduleKey === "crm";

  const { t } = useTranslation();

  const config = getModuleConfig(moduleKey, t);

  const [searchValue, setSearchValue] = useState("");
  const [liveRows, setLiveRows] = useState<unknown[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsLiveModalOpen] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAction = (actionId: string) => {
    if (actionId.startsWith("add-") || actionId.startsWith("new-") || actionId.startsWith("create-")) {
      setFormData({});
      setIsLiveModalOpen(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      switch (moduleKey) {
        case "hr":
          await hrService.createEmployee(formData);
          break;
        case "church":
          await churchService.addMember(formData);
          break;
        case "coaches":
          await coachesService.addClient(formData);
          break;
        case "freelancer":
          await freelancerService.createProject(formData);
          break;
      }
      setIsLiveModalOpen(false);
      refreshData();
    } catch (error) {
      console.error("Failed to create record:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const refreshData = useCallback(async () => {
    if (isCrm) return;
    const rows = await fetchModuleRows(moduleKey);
    if (rows !== null) setLiveRows(rows);
  }, [isCrm, moduleKey]);

  // Initial fetch + polling
  useEffect(() => {
    if (isCrm) return;
    setLiveRows(null); // reset when module changes
    setLoading(true);
    fetchModuleRows(moduleKey).then((rows) => {
      if (rows !== null) setLiveRows(rows);
      setLoading(false);
    });
    const id = setInterval(refreshData, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [moduleKey, refreshData]);

  if (isCrm) {
    return <CRMDashboard />;
  }

  // Use live rows when available, otherwise fall back to static demo data
  const activeTableData = liveRows ?? config.tableData;

  const isRecord = (value: unknown): value is Record<string, unknown> => {
    return typeof value === "object" && value !== null;
  };

  const activeTableRows = activeTableData.filter(isRecord);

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
  const filteredData = activeTableRows.filter((row) => {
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
              primaryAction={{
                ...config.primaryAction,
                onClick: () => handleAction(config.primaryAction.id),
              }}
              secondaryActions={config.secondaryActions?.map(a => ({
                ...a,
                onClick: () => handleAction(a.id),
              }))}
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

        <Dialog open={isModalOpen} onOpenChange={setIsLiveModalOpen}>
          <DialogContent className="bg-slate-900 border-white/10 text-white">
            <DialogHeader>
              <DialogTitle>{config.primaryAction.label}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              {config.columns.filter(col => col.key !== 'status' && col.key !== 'lastAttendance' && col.key !== 'nextSession').map((col) => (
                <div key={col.key as string} className="space-y-2">
                  <Label htmlFor={col.key as string}>{col.label}</Label>
                  <Input
                    id={col.key as string}
                    value={formData[col.key as string] || ""}
                    onChange={(e) => setFormData({ ...formData, [col.key as string]: e.target.value })}
                    className="bg-white/5 border-white/10 text-white"
                    placeholder={`Enter ${col.label.toLowerCase()}...`}
                    required
                  />
                </div>
              ))}
              <div className="space-y-2">
                <Label>Status</Label>
                <Select 
                  value={formData.status || "active"} 
                  onValueChange={(val) => setFormData({ ...formData, status: val })}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/10 text-white">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter className="pt-4">
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={() => setIsLiveModalOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flyn-button-gradient"
                >
                  {isSubmitting ? "Creating..." : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
};

export default DashboardModule;
