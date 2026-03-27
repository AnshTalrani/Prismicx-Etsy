import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import { Search, Plus, Sparkles, Download, RefreshCw } from "lucide-react";
import {
  EnhancedDataTable,
  AnalyticsPanel,
  AIInsightPanel,
  SystemFeed,
  getModuleConfig,
  renderStatusBadge,
} from "@/components/dashboard";
import CRMDashboard from "./CRMDashboard";
import { freelancerService } from "@/services/freelancer.service";
import { getEtsyService } from "@/services/etsy.service";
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
const POLL_INTERVAL = 30_000;

/** Per-module form field configurations */
const MODULE_FORM_FIELDS: Record<string, Array<{ key: string; label: string; type: "text" | "select" | "email" | "date"; options?: string[]; required?: boolean }>> = {
  orders: [
    { key: "customerName", label: "Customer Name", type: "text", required: true },
    { key: "items", label: "Number of Items", type: "text" },
    { key: "total", label: "Order Total ($)", type: "text", required: true },
    { key: "orderDate", label: "Order Date", type: "date" },
  ],
  listings: [
    { key: "title", label: "Listing Title", type: "text", required: true },
    { key: "price", label: "Price ($)", type: "text", required: true },
    { key: "stock", label: "Stock Quantity", type: "text" },
    { key: "category", label: "Category", type: "select", options: ["Home Décor", "Accessories", "Stationery", "Gifts", "Clothing", "Jewellery"] },
  ],
  reviews: [
    { key: "customerName", label: "Customer Name", type: "text", required: true },
    { key: "rating", label: "Rating", type: "select", options: ["⭐⭐⭐⭐⭐", "⭐⭐⭐⭐", "⭐⭐⭐", "⭐⭐", "⭐"] },
    { key: "listing", label: "Listing", type: "text" },
    { key: "comment", label: "Comment", type: "text" },
  ],
  inventory: [
    { key: "sku", label: "SKU", type: "text", required: true },
    { key: "listing", label: "Listing Name", type: "text", required: true },
    { key: "stock", label: "Stock Quantity", type: "text", required: true },
    { key: "reorderPoint", label: "Reorder Alert At", type: "text" },
  ],
  marketing: [
    { key: "campaign", label: "Campaign Name", type: "text", required: true },
    { key: "type", label: "Type", type: "select", options: ["Etsy Ads", "Coupon", "Promotion", "Offsite Ads"] },
    { key: "spend", label: "Budget ($)", type: "text" },
  ],
  freelancers: [
    { key: "name", label: "Project Name", type: "text", required: true },
    { key: "contractor", label: "Contractor", type: "text", required: true },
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

/** Fetch live analytics — returns null for Etsy modules (will use static config data) */
async function fetchModuleAnalytics(moduleKey: string, range: string): Promise<any[] | null> {
  try {
    if (moduleKey === "freelancers" || moduleKey === "freelancer") {
      const result = await freelancerService.getAnalytics(range);
      return result?.charts ?? null;
    }
    const etsySvc = getEtsyService(moduleKey);
    if (etsySvc) {
      // Etsy modules currently return stats from separate stat endpoint, not specific chart data
      // but if in future we add analytics endpoint, it should go here.
      return null;
    }
    return null;
  } catch {
    return null;
  }
}

/** Fetch live AI insights — returns null for Etsy modules (will use static config data) */
async function fetchModuleInsights(moduleKey: string): Promise<any[] | null> {
  try {
    if (moduleKey === "freelancers" || moduleKey === "freelancer") {
      const result = await freelancerService.getInsights();
      return result?.insights ?? null;
    }
    return null;
  } catch {
    return null;
  }
}

/** Fetch real-time KPI stats for the given module key */
async function fetchModuleStats(moduleKey: string): Promise<Record<string, unknown> | null> {
  try {
    if (moduleKey === "freelancers" || moduleKey === "freelancer") {
      return (await freelancerService.getStats()) as any;
    }
    const etsySvc = getEtsyService(moduleKey);
    if (etsySvc) return await etsySvc.getStats();
    return null;
  } catch {
    return null;
  }
}

/** Fetch table rows for the given module key */
async function fetchModuleRows(moduleKey: string): Promise<unknown[] | null> {
  try {
    let rows: unknown[] | null = null;
    if (moduleKey === "freelancers" || moduleKey === "freelancer") {
      rows = await freelancerService.getProjects({ limit: 200 });
    } else {
      const etsySvc = getEtsyService(moduleKey);
      if (etsySvc) {
        const res = await etsySvc.findAll({ limit: 200 });
        rows = res.data;
      }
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
  const [liveStats, setLiveStats] = useState<Record<string, unknown> | null>(null);
  const [liveAnalytics, setLiveAnalytics] = useState<any[] | null>(null);
  const [liveInsights, setLiveInsights] = useState<any[] | null>(null);
  const [analyticsRange, setAnalyticsRange] = useState("30d");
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
    const etsySvc = getEtsyService(moduleKey);
    try {
      if (moduleKey === "freelancers" || moduleKey === "freelancer") {
        await freelancerService.createProject({ ...formData, clientName: formData.contractor ?? formData.clientName } as any);
      } else if (etsySvc) {
        await etsySvc.create(formData);
      } else {
        const newRow = { ...formData, id: `local_${Date.now()}`, status: formData.status || "pending" };
        setLiveRows((prev) => (prev ? [newRow, ...prev] : [newRow]));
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
    try {
      if (moduleKey === "freelancers" || moduleKey === "freelancer") {
        await freelancerService.deleteProject(id);
      } else {
        const etsySvc = getEtsyService(moduleKey);
        if (etsySvc) await etsySvc.delete(id);
      }
    } catch (error) {
      console.error("Delete failed, re-syncing:", error);
      refreshData();
    }
  };

  const handleBulkDelete = async (ids: string[]) => {
    await Promise.all(ids.map((id) => handleDeleteRow(id)));
  };

  const refreshData = useCallback(async () => {
    if (isCrm) return;
    const [rows, stats] = await Promise.all([
      fetchModuleRows(moduleKey),
      fetchModuleStats(moduleKey)
    ]);
    if (rows !== null) setLiveRows(rows);
    if (stats !== null) setLiveStats(stats);
  }, [isCrm, moduleKey]);

  // Re-fetch analytics when range changes
  useEffect(() => {
    if (isCrm) return;
    fetchModuleAnalytics(moduleKey, analyticsRange).then((charts) => {
      if (charts !== null) setLiveAnalytics(charts);
    });
  }, [analyticsRange, moduleKey, isCrm]);

  // Initial fetch + polling
  useEffect(() => {
    if (isCrm) return;
    setLiveRows(null); // reset when module changes
    setLiveStats(null);
    setLiveAnalytics(null);
    setLiveInsights(null);
    setLoading(true);
    Promise.all([
      fetchModuleRows(moduleKey),
      fetchModuleStats(moduleKey),
      fetchModuleAnalytics(moduleKey, analyticsRange),
      fetchModuleInsights(moduleKey),
    ]).then(([rows, stats, charts, insights]) => {
      if (rows !== null) setLiveRows(rows);
      if (stats !== null) setLiveStats(stats);
      if (charts !== null) setLiveAnalytics(charts);
      if (insights !== null) setLiveInsights(insights);
      setLoading(false);
    });
    const id = setInterval(refreshData, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [moduleKey, refreshData]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const displayKpis = config.kpis.map((kpi) => {
    let overrideValue = kpi.value;

    // Override with live stats if available
    const liveStatsVal = liveStats ? (liveStats as any)[kpi.id] : null;
    if (liveStatsVal !== undefined && liveStatsVal !== null) {
      overrideValue = String(liveStatsVal);
      // Currency formatting for revenue/total/spend
      if (kpi.id === 'revenue' || kpi.id === 'total' || kpi.id === 'spend' || kpi.id === 'totalRevenue') {
        const num = parseFloat(String(liveStatsVal).replace('$', '').replace(',', ''));
        if (!isNaN(num)) overrideValue = `$${num.toLocaleString()}`;
      }
    }

    return { ...kpi, value: loading ? "..." : overrideValue };
  });

  const entityLabel = moduleKey === "orders" ? "order"
    : moduleKey === "listings" ? "listing"
    : moduleKey === "reviews" ? "review"
    : moduleKey === "inventory" ? "SKU"
    : moduleKey === "marketing" ? "campaign"
    : moduleKey === "freelancers" ? "project"
    : "item";

  // Use the config's static analytics/insights when no live data is available
  const activeAnalytics = liveAnalytics ?? config.analytics ?? null;
  const activeInsights = liveInsights ?? config.aiInsights ?? null;
  const activeSystemEvents = config.systemEvents ?? null;

  const hasSidebar = !!(activeAnalytics?.length || activeInsights?.length || activeSystemEvents?.length);

  return (
    <AppLayout>
      <div className="flex-1 overflow-auto">
        <div className="px-6 py-5 space-y-4">

          {/* ── Header row ── */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-semibold text-white">{config.title}</h1>
                {loading ? (
                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/10">
                    <RefreshCw className="w-2.5 h-2.5 animate-spin" /> Loading
                  </span>
                ) : liveRows ? (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">● Live</span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Demo</span>
                )}
              </div>
              {config.description && (
                <p className="text-xs text-slate-500 mt-0.5">{config.description}</p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
              {/* AI actions */}
              {config.aiActions && config.aiActions.length > 0 && (
                <div className="flex items-center gap-0.5 px-1.5 py-1 rounded-lg bg-primary/5 border border-primary/20">
                  {config.aiActions.map((action: any) => (
                    <button
                      key={action.id}
                      onClick={() => handleAction(action.id)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-primary hover:bg-primary/10 transition-colors"
                    >
                      <Sparkles className="w-3 h-3" />
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
              {/* Secondary actions */}
              {config.secondaryActions?.map((action: any) => (
                <button
                  key={action.id}
                  onClick={() => handleAction(action.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <Download className="w-3 h-3" />
                  {action.label}
                </button>
              ))}
              {/* Primary action */}
              {config.primaryAction && (
                <button
                  onClick={() => handleAction(config.primaryAction.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:opacity-90 transition-opacity shadow-lg shadow-indigo-500/20"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {config.primaryAction.label}
                </button>
              )}
            </div>
          </div>

          {/* ── KPI Cards ── */}
          <div className={`grid gap-3 ${displayKpis.length === 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2 lg:grid-cols-3"}`}>
            {displayKpis.map((kpi) => (
              <div
                key={kpi.id}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-4 hover:bg-white/[0.05] transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="p-1.5 rounded-lg bg-white/5">
                    {kpi.icon && <kpi.icon className="h-4 w-4 text-slate-300" />}
                  </div>
                  {kpi.trend && (
                    <span className={`text-xs font-medium ${kpi.trend.positive !== false ? "text-emerald-400" : "text-red-400"}`}>
                      {kpi.trend.positive !== false ? "↑" : "↓"} {kpi.trend.value}
                    </span>
                  )}
                </div>
                <p className="text-2xl font-bold text-white tracking-tight">{kpi.value}</p>
                <p className="text-xs text-slate-400 mt-1">{kpi.label}</p>
              </div>
            ))}
          </div>

          {/* ── Main grid: table + right sidebar ── */}
          <div className={`grid gap-4 ${hasSidebar ? "grid-cols-1 lg:grid-cols-[1fr_288px]" : "grid-cols-1"}`}>

            {/* Table */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden min-w-0">
              {/* Table toolbar */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
                <div className="relative flex-1 max-w-xs">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                  <input
                    placeholder={`Search ${config.title.toLowerCase()}…`}
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-white/20 transition-colors"
                  />
                </div>
                <span className="text-xs text-slate-500 ml-auto tabular-nums">
                  {filteredData.length} {loading ? "(loading…)" : liveRows ? "· live" : "· demo"}
                </span>
              </div>
              <EnhancedDataTable
                key={moduleKey}
                title=""
                columns={columnsWithRenderer}
                data={filteredData}
                selectable
                onDeleteRow={handleDeleteRow}
                bulkActions={[
                  { id: "export", label: t("common.export"), onClick: (_ids: string[]) => handleExport() },
                  { id: "delete", label: t("common.delete"), onClick: (ids: string[]) => handleBulkDelete(ids), variant: "destructive" as const },
                ]}
                savedViews={[
                  { id: "all", name: t("common.all") },
                  { id: "active", name: t("common.active") },
                  { id: "pending", name: t("common.pending") },
                ]}
                currentView="all"
              />
            </div>

            {/* Right sidebar */}
            {hasSidebar && (
              <div className="space-y-4">
                {activeAnalytics && activeAnalytics.length > 0 && (
                  <AnalyticsPanel
                    charts={activeAnalytics}
                    selectedRange={analyticsRange}
                    onRangeChange={(range) => setAnalyticsRange(range)}
                  />
                )}
                {activeInsights && activeInsights.length > 0 && (
                  <AIInsightPanel insights={activeInsights} />
                )}
                {activeSystemEvents && activeSystemEvents.length > 0 && (
                  <SystemFeed events={activeSystemEvents} />
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Add record modal ── */}
      <Dialog open={isModalOpen} onOpenChange={setIsLiveModalOpen}>
        <DialogContent className="bg-slate-900 border-white/10 text-white max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{config.primaryAction.label}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            {(MODULE_FORM_FIELDS[moduleKey] ?? config.columns
              .filter((col: any) => !["status", "lastAttendance", "nextSession", "healthStatus", "activePrograms", "successProbability", "capacityStatus", "discipleshipStage", "ministryTier", "givingCapacity"].includes(col.key as string))
              .map((col: any) => ({ key: col.key as string, label: col.label, type: "text" as const }))
            ).map((field: any) => (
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
                      {field.options.map((opt: string) => (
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
              <Button type="button" variant="ghost" onClick={() => setIsLiveModalOpen(false)} className="text-slate-400 hover:text-white">
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="prismicx-button-gradient">
                {isSubmitting ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default DashboardModule;
