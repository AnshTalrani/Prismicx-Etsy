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
import { eventsService } from "@/services/events.service";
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

/** Per-module form field configurations with dropdown options */
const MODULE_FORM_FIELDS: Record<string, Array<{ key: string; label: string; type: "text" | "select" | "email" | "date"; options?: string[]; required?: boolean }>> = {
  hr: [
    { key: "name", label: "Employee Name", type: "text", required: true },
    { key: "email", label: "Email", type: "email", required: true },
    { key: "department", label: "Department", type: "select", options: ["Engineering", "Design", "Marketing", "HR", "Sales", "Finance", "Support"] },
    { key: "position", label: "Role / Position", type: "text" },
  ],
  church: [
    { key: "name", label: "Full Name", type: "text", required: true },
    { key: "email", label: "Email", type: "email" },
    { key: "membership_type", label: "Membership Type", type: "select", options: ["member", "leader", "volunteer", "guest"] },
    { key: "discipleshipStage", label: "Discipleship Stage", type: "select", options: ["New Visitor", "Regular", "Leader"] },
    { key: "ministryTier", label: "Ministry Tier", type: "select", options: ["Guest", "Volunteer", "Member", "Core Team"] },
  ],
  coaches: [
    { key: "name", label: "Client Name", type: "text", required: true },
    { key: "email", label: "Email", type: "email" },
    { key: "program", label: "Program", type: "select", options: ["executive", "life_coaching", "career", "individual"] },
    { key: "goals", label: "Goals", type: "text" },
  ],
  events: [
    { key: "name", label: "Event Name", type: "text", required: true },
    { key: "date", label: "Date", type: "date", required: true },
    { key: "time", label: "Time", type: "text" },
    { key: "location", label: "Location", type: "text" },
    { key: "visibility", label: "Visibility", type: "select", options: ["Public", "Members-only", "Private"] },
    { key: "description", label: "Description", type: "text" },
  ],
  freelancers: [
    { key: "name", label: "Project Name", type: "text", required: true },
    { key: "clientName", label: "Client Name", type: "text", required: true },
    { key: "clientEmail", label: "Client Email", type: "email" },
    { key: "budget", label: "Budget ($)", type: "text" },
    { key: "deadline", label: "Deadline", type: "date" },
  ],
};

/**
 * Normalise a raw backend row so it always has an `id` field.
 * NocoBase + MongoDB backends often return `_id` instead of `id`.
 */
function normalizeRow(row: unknown): unknown {
  if (typeof row !== "object" || row === null) return row;
  const r = row as Record<string, unknown>;
  if (!r.id && r._id) return { ...r, id: r._id };
  return r;
}

/** Fetch table rows for the given module key from the NestJS backend */
async function fetchModuleRows(moduleKey: string): Promise<unknown[] | null> {
  try {
    let rows: unknown[] | null = null;
    switch (moduleKey) {
      case "hr":          rows = await hrService.getEmployees({ limit: 200 }); break;
      case "church":      rows = await churchService.getMembers({ limit: 200 }); break;
      case "coaches":     rows = await coachesService.getClients({ limit: 200 }); break;
      case "freelancer":
      case "freelancers": rows = await freelancerService.getProjects({ limit: 200 }); break;
      case "events":      rows = await eventsService.getEvents({ limit: 200 }); break;
      default:            return null;
    }
    return rows ? rows.map(normalizeRow) : rows;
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
    } else if (actionId === "export") {
      handleExport();
    }
  };

  const handleExport = () => {
    const rows = liveRows ?? config.tableData as Record<string, unknown>[];
    if (!rows || rows.length === 0) return;
    const recordRows = rows.filter((r): r is Record<string, unknown> => typeof r === "object" && r !== null);
    const headers = config.columns.map((c) => c.label).join(",");
    const csvRows = recordRows.map((row) =>
      config.columns.map((c) => {
        const val = (row as Record<string, unknown>)[c.key as string];
        const str = val == null ? "" : String(val);
        return str.includes(",") ? `"${str}"` : str;
      }).join(",")
    );
    const csv = [headers, ...csvRows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${moduleKey}-export.csv`;
    a.click();
    URL.revokeObjectURL(url);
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
        case "freelancers":
          await freelancerService.createProject({ ...formData, title: formData.name ?? formData.title, clientName: formData.clientName ?? formData.client });
          break;
        case "events":
          await eventsService.createEvent(formData);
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

  const handleDeleteRow = async (id: string) => {
    // Optimistic update — remove immediately so the UI reflects the change at once
    setLiveRows((prev) =>
      prev
        ? prev.filter((r) => {
            if (typeof r === "object" && r !== null) {
              const row = r as Record<string, unknown>;
              return String(row.id ?? row._id ?? "") !== id;
            }
            return true;
          })
        : prev
    );
    // Fire-and-forget the backend call; on failure, refreshData will restore truth
    try {
      switch (moduleKey) {
        case "hr":           hrService.deleteEmployee(id); break;
        case "church":       churchService.deleteMember(id); break;
        case "coaches":      coachesService.deleteClient(id); break;
        case "freelancer":
        case "freelancers":  freelancerService.deleteProject(id); break;
        case "events":       eventsService.deleteEvent(id); break;
      }
    } catch (error) {
      console.error("Delete failed, re-syncing:", error);
      refreshData(); // restore state if the call failed
    }
  };

  const handleBulkDelete = async (ids: string[]) => {
    await Promise.all(ids.map((id) => handleDeleteRow(id)));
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
              key={moduleKey}
              title={loading ? `${config.tableTitle ?? ''} (loading…)` : (liveRows ? `${config.tableTitle ?? ''} · live` : config.tableTitle)}
              columns={columnsWithRenderer}
              data={filteredData}
              selectable
              onDeleteRow={handleDeleteRow}
              bulkActions={[
                { id: "export", label: t("common.export"), onClick: (_ids) => handleExport() },
                { id: "delete", label: t("common.delete"), onClick: (ids) => handleBulkDelete(ids), variant: "destructive" },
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
          <DialogContent className="bg-slate-900 border-white/10 text-white max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{config.primaryAction.label}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              {(MODULE_FORM_FIELDS[moduleKey] ?? config.columns
                .filter(col => !["status","lastAttendance","nextSession","healthStatus","activePrograms","successProbability","capacityStatus","discipleshipStage","ministryTier","givingCapacity"].includes(col.key as string))
                .map(col => ({ key: col.key as string, label: col.label, type: "text" as const }))
              ).map((field) => (
                <div key={field.key} className="space-y-2">
                  <Label htmlFor={field.key}>{field.label}</Label>
                  {field.type === "select" && field.options ? (
                    <Select
                      value={formData[field.key] || ""}
                      onValueChange={(val) => setFormData({ ...formData, [field.key]: val })}
                    >
                      <SelectTrigger className="bg-white/5 border-white/10 text-white">
                        <SelectValue placeholder={`Select ${field.label.toLowerCase()}...`} />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-white/10 text-white">
                        {field.options.map((opt) => (
                          <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id={field.key}
                      type={field.type === "email" ? "email" : field.type === "date" ? "date" : "text"}
                      value={formData[field.key] || ""}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      className="bg-white/5 border-white/10 text-white"
                      placeholder={`Enter ${field.label.toLowerCase()}...`}
                      required={field.required}
                    />
                  )}
                </div>
              ))}
              {/* Status field — always show for modules that have it */}
              {!["events"].includes(moduleKey) && (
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
              )}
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
