import {
  Users, TrendingUp, Clock, DollarSign, Calendar, Briefcase,
  UserCheck, FileText, Target, Heart, Building, GraduationCap,
  Mail, Phone, Sparkles, UserPlus, Download, Send, MessageSquare,
  BarChart3, BookOpen, Activity, CheckCircle, AlertTriangle
} from "lucide-react";
import type { KPI } from "./KPIStrip";
import type { ActionItem } from "./ActionBar";
import type { AIInsight } from "./AIInsightPanel";
import type { SystemEvent } from "./SystemFeed";
import type { TableColumn } from "./EnhancedDataTable";
import { TFunction } from "i18next";

import type { HealthStatus } from "./HealthStatusChip";
import type { DashboardRole } from "./RoleVisibility";

// ============= Base Module Configuration Interface =============
export interface ModuleConfig {
  id: string;
  title: string;
  description: string;
  /** Layer 1: KPIs (3-6 required) */
  kpis: KPI[];
  /** KPIs that require financial visibility (Founder/Admin only) */
  financialKPIIds?: string[];
  /** Layer 2: Actions */
  primaryAction: ActionItem;
  secondaryActions?: ActionItem[];
  aiActions?: ActionItem[];
  /** Use Add/Invite toggle instead of simple primary action */
  useAddInviteToggle?: boolean;
  /** Entity type for Add/Invite toggle */
  addInviteEntityType?: "member" | "guest" | "attendee";
  /** Layer 3: Table configuration */
  tableTitle?: string;
  columns: TableColumn<Record<string, unknown>>[];
  tableData: unknown[];
  /** Show health status chips in table */
  showHealthStatus?: boolean;
  /** Support tabbed profile view (Coaches) */
  supportsTabbedProfile?: boolean;
  /** Layer 4: Analytics charts */
  analytics?: {
    id: string;
    title: string;
    type: "bar" | "progress" | "donut";
    data: { label: string; value: number }[];
  }[];
  /** Layer 5: AI Insights */
  aiInsights?: AIInsight[];
  /** Layer 6: System events */
  systemEvents?: SystemEvent[];
  /** Multi-campus/tenant support */
  supportsMultiCampus?: boolean;
  /** Default campuses for multi-campus modules */
  campuses?: Array<{
    id: string;
    name: string;
    location?: string;
    memberCount?: number;
  }>;
  /** Role-based visibility overrides */
  roleVisibility?: Partial<Record<DashboardRole, {
    hiddenKPIIds?: string[];
    hideAnalytics?: boolean;
    hideAIInsights?: boolean;
  }>>;
}

// ============= CRM Module =============
export const getCrmConfig = (t: TFunction): ModuleConfig => ({
  id: "crm",
  title: t("moduleConfig.crm.title"),
  description: t("moduleConfig.crm.description"),
  kpis: [
    { id: "leads", label: t("moduleConfig.crm.kpis.leads"), value: "1,234", icon: Users, gradient: "from-primary to-flyn-purple-deep" },
    { id: "qualified", label: t("moduleConfig.crm.kpis.qualified"), value: "456", icon: Target, trend: { value: "+12% this week", positive: true }, gradient: "from-flyn-cyan to-primary" },
    { id: "deals", label: t("moduleConfig.crm.kpis.deals"), value: "$89K", icon: DollarSign, gradient: "from-status-active to-flyn-cyan" },
    { id: "conversion", label: t("moduleConfig.crm.kpis.conversion"), value: "24%", icon: TrendingUp, trend: { value: "+3.2%", positive: true }, gradient: "from-primary to-flyn-cyan" },
  ],
  primaryAction: { id: "add-lead", label: t("moduleConfig.crm.actions.addLead"), icon: UserPlus },
  secondaryActions: [
    { id: "import", label: t("moduleConfig.crm.actions.import"), icon: Download },
  ],
  aiActions: [
    { id: "ai-suggest", label: t("moduleConfig.crm.actions.aiSuggest"), icon: Sparkles },
  ],
  tableTitle: t("moduleConfig.crm.table.title"),
  columns: [
    { key: "name", label: t("moduleConfig.crm.table.columns.name"), sortable: true },
    { key: "status", label: t("moduleConfig.crm.table.columns.status"), sortable: true },
    { key: "company", label: t("moduleConfig.crm.table.columns.company"), sortable: true },
    { key: "email", label: t("moduleConfig.crm.table.columns.email") },
    { key: "lastContact", label: t("moduleConfig.crm.table.columns.lastContact"), sortable: true },
  ],
  tableData: [
    { id: "1", name: "Caroline Hall", status: "lead", company: "Erasmus", email: "caroline@erasmus.com", lastContact: "Today" },
    { id: "2", name: "James Wilson", status: "qualified", company: "TechCorp", email: "james@techcorp.com", lastContact: "Yesterday" },
    { id: "3", name: "Diana Morales", status: "active", company: "AdminPro", email: "diana@adminpro.com", lastContact: "2 days ago" },
    { id: "4", name: "Jacob Hawkins", status: "pending", company: "ClientCo", email: "jacob@clientco.com", lastContact: "1 week ago" },
  ],
  analytics: [
    {
      id: "pipeline", title: t("moduleConfig.crm.analytics.pipeline"), type: "bar", data: [
        { label: "New", value: 45 }, { label: "Qualified", value: 32 }, { label: "Proposal", value: 18 }, { label: "Won", value: 12 }
      ]
    },
    {
      id: "sources", title: t("moduleConfig.crm.analytics.sources"), type: "donut", data: [
        { label: "Website", value: 35 }, { label: "Referral", value: 28 }, { label: "Social", value: 22 }, { label: "Other", value: 15 }
      ]
    },
    {
      id: "activity", title: t("moduleConfig.crm.analytics.activity"), type: "progress", data: [
        { label: "Emails", value: 145 }, { label: "Calls", value: 67 }, { label: "Meetings", value: 23 }
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: t("moduleConfig.crm.aiInsights.followUp"), description: t("moduleConfig.crm.aiInsights.followUpDesc"), type: "suggestion", priority: "high", actionLabel: "View Lead" },
    { id: "2", title: t("moduleConfig.crm.aiInsights.conversionTrend"), description: t("moduleConfig.crm.aiInsights.conversionTrendDesc"), type: "trend" },
    { id: "3", title: t("moduleConfig.crm.aiInsights.attentionNeeded"), description: t("moduleConfig.crm.aiInsights.attentionNeededDesc"), type: "warning", priority: "medium" },
  ],
  systemEvents: [
    { id: "1", title: t("moduleConfig.crm.systemEvents.emailed"), timestamp: "2:15 PM", type: "email", actor: "Sarah" },
    { id: "2", title: t("moduleConfig.crm.systemEvents.newLead"), timestamp: "11:20 AM", type: "created", actor: "System" },
    { id: "3", title: t("moduleConfig.crm.systemEvents.dealClosed"), timestamp: "9:42 AM", type: "completed", actor: "Mike" },
    { id: "4", title: t("moduleConfig.crm.systemEvents.statusUpdated"), timestamp: "Yesterday", type: "updated", actor: "Sarah" },
  ],
});

// ============= HR Module =============
export const getHrConfig = (t: TFunction): ModuleConfig => ({
  id: "hr",
  title: t("moduleConfig.hr.title"),
  description: t("moduleConfig.hr.description"),
  kpis: [
    { id: "employees", label: t("moduleConfig.hr.kpis.employees"), value: "256", icon: Users, gradient: "from-primary to-flyn-purple-deep" },
    { id: "attendance", label: t("moduleConfig.hr.kpis.attendance"), value: "94%", icon: UserCheck, gradient: "from-flyn-cyan to-primary" },
    { id: "leave", label: t("moduleConfig.hr.kpis.leave"), value: "8", icon: Clock, gradient: "from-status-pending to-flyn-cyan" },
    { id: "positions", label: t("moduleConfig.hr.kpis.positions"), value: "12", icon: Briefcase, gradient: "from-status-active to-primary" },
  ],
  primaryAction: { id: "add-employee", label: t("moduleConfig.hr.actions.addEmployee"), icon: UserPlus },
  secondaryActions: [
    { id: "payroll", label: t("moduleConfig.hr.actions.payroll"), icon: DollarSign },
  ],
  aiActions: [
    { id: "ai-schedule", label: t("moduleConfig.hr.actions.smartSchedule"), icon: Sparkles },
  ],
  tableTitle: t("moduleConfig.hr.table.title"),
  columns: [
    { key: "name", label: t("moduleConfig.hr.table.columns.employee"), sortable: true },
    { key: "department", label: t("moduleConfig.hr.table.columns.department"), sortable: true },
    { key: "status", label: t("moduleConfig.hr.table.columns.status"), sortable: true },
    { key: "role", label: t("moduleConfig.hr.table.columns.role") },
  ],
  tableData: [
    { id: "1", name: "Tanner Wakefield", department: "Engineering", status: "present", role: "Project Manager" },
    { id: "2", name: "Jordan Chan", department: "Design", status: "present", role: "Product Designer" },
    { id: "3", name: "Emily Baker", department: "Marketing", status: "on_leave", role: "Copywriter" },
    { id: "4", name: "Logan Carter", department: "Engineering", status: "present", role: "Senior Developer" },
  ],
  analytics: [
    {
      id: "payroll", title: t("moduleConfig.hr.analytics.payrollTrend"), type: "bar", data: [
        { label: "Jan", value: 28 }, { label: "Feb", value: 32 }, { label: "Mar", value: 35 }, { label: "Apr", value: 38 }, { label: "May", value: 45 }
      ]
    },
    {
      id: "departments", title: t("moduleConfig.hr.analytics.byDepartment"), type: "donut", data: [
        { label: "Engineering", value: 85 }, { label: "Design", value: 32 }, { label: "Marketing", value: 45 }, { label: "Sales", value: 38 }
      ]
    },
    {
      id: "attendance", title: t("moduleConfig.hr.analytics.attendanceRate"), type: "progress", data: [
        { label: "This Week", value: 94 }, { label: "Last Week", value: 91 }, { label: "This Month", value: 93 }
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: t("moduleConfig.hr.aiInsights.schedulingConflict"), description: t("moduleConfig.hr.aiInsights.schedulingConflictDesc"), type: "warning", priority: "high", actionLabel: "Resolve" },
    { id: "2", title: t("moduleConfig.hr.aiInsights.reviewsDue"), description: t("moduleConfig.hr.aiInsights.reviewsDueDesc"), type: "suggestion", priority: "medium" },
  ],
  systemEvents: [
    { id: "1", title: t("moduleConfig.hr.systemEvents.trainingScheduled"), timestamp: "3:00 PM", type: "meeting", actor: "HR Team" },
    { id: "2", title: t("moduleConfig.hr.systemEvents.leaveApproved"), timestamp: "2:30 PM", type: "completed", actor: "Manager" },
    { id: "3", title: t("moduleConfig.hr.systemEvents.policyUpdated"), timestamp: "11:00 AM", type: "updated", actor: "Admin" },
  ],
});

// ============= Events Module =============
// Focus: Conversion funnel and real-time registration tracking
export const getEventsConfig = (t: TFunction): ModuleConfig => ({
  id: "events",
  title: t("moduleConfig.events.title"),
  description: t("moduleConfig.events.description"),
  kpis: [
    { id: "registrations", label: t("moduleConfig.events.kpis.registrations"), value: "1,892", icon: Users, gradient: "from-primary to-flyn-purple-deep" },
    { id: "conversion", label: t("moduleConfig.events.kpis.conversion"), value: "34%", icon: TrendingUp, trend: { value: "Invite-to-Attend", positive: true }, gradient: "from-flyn-cyan to-primary" },
    { id: "revenue", label: t("moduleConfig.events.kpis.revenue"), value: "$45K", icon: DollarSign, gradient: "from-status-active to-flyn-cyan" },
    { id: "checkedin", label: t("moduleConfig.events.kpis.checkedIn"), value: "156", icon: CheckCircle, gradient: "from-flyn-purple-deep to-primary", onClick: () => console.log("Open rapid check-in") },
  ],
  financialKPIIds: ["revenue"],
  primaryAction: { id: "create-event", label: t("moduleConfig.events.actions.createEvent"), icon: Calendar },
  useAddInviteToggle: true,
  addInviteEntityType: "guest",
  secondaryActions: [
    { id: "invite", label: t("moduleConfig.events.actions.inviteGuests"), icon: Send },
    { id: "export", label: t("moduleConfig.events.actions.exportList"), icon: Download },
  ],
  aiActions: [
    { id: "ai-draft", label: t("moduleConfig.events.actions.draftDescription"), icon: Sparkles },
  ],
  tableTitle: t("moduleConfig.events.table.title"),
  columns: [
    { key: "name", label: t("moduleConfig.events.table.columns.eventName"), sortable: true },
    { key: "dateTime", label: t("moduleConfig.events.table.columns.dateTime"), sortable: true },
    { key: "capacityStatus", label: t("moduleConfig.events.table.columns.capacity"), sortable: true },
    { key: "visibility", label: t("moduleConfig.events.table.columns.visibility"), sortable: true },
  ],
  tableData: [
    { id: "1", name: "Winter Gala 2026", dateTime: "Jan 15, 7:00 PM", capacityStatus: "80% Full", visibility: "Public" },
    { id: "2", name: "Leadership Summit", dateTime: "Jan 22, 9:00 AM", capacityStatus: "45% Full", visibility: "Members-only" },
    { id: "3", name: "Community Mixer", dateTime: "Jan 28, 6:00 PM", capacityStatus: "95% Full", visibility: "Public" },
    { id: "4", name: "Private Workshop", dateTime: "Feb 5, 2:00 PM", capacityStatus: "60% Full", visibility: "Private" },
  ],
  analytics: [
    {
      id: "funnel", title: t("moduleConfig.events.analytics.funnel"), type: "bar", data: [
        { label: "Invited", value: 5000 }, { label: "Viewed", value: 2800 }, { label: "Registered", value: 1892 }, { label: "Attended", value: 1450 }
      ]
    },
    {
      id: "channels", title: t("moduleConfig.events.analytics.channels"), type: "donut", data: [
        { label: "Email", value: 45 }, { label: "SMS", value: 28 }, { label: "WhatsApp", value: 18 }, { label: "Direct", value: 9 }
      ]
    },
    {
      id: "velocity", title: t("moduleConfig.events.analytics.velocity"), type: "progress", data: [
        { label: "Today", value: 45 }, { label: "Yesterday", value: 38 }, { label: "This Week Avg", value: 42 }
      ]
    },
  ],
  roleVisibility: {
    agent: { hiddenKPIIds: ["revenue"], hideAnalytics: true, hideAIInsights: true },
  },
  aiInsights: [
    { id: "1", title: t("moduleConfig.events.aiInsights.lowRsvp"), description: t("moduleConfig.events.aiInsights.lowRsvpDesc"), type: "warning", priority: "high", actionLabel: "Send SMS Blast" },
    { id: "2", title: t("moduleConfig.events.aiInsights.attendanceEst"), description: t("moduleConfig.events.aiInsights.attendanceEstDesc"), type: "trend" },
    { id: "3", title: t("moduleConfig.events.aiInsights.optimalTime"), description: t("moduleConfig.events.aiInsights.optimalTimeDesc"), type: "suggestion" },
  ],
  systemEvents: [
    { id: "1", title: t("moduleConfig.events.systemEvents.newRsvp"), timestamp: "1:45 PM", type: "created", actor: "Sarah Johnson" },
    { id: "2", title: t("moduleConfig.events.systemEvents.paymentConfirmed"), timestamp: "12:30 PM", type: "completed", actor: "Mike Chen" },
    { id: "3", title: t("moduleConfig.events.systemEvents.feedbackSubmitted"), timestamp: "11:15 AM", type: "updated", actor: "Lisa Wang" },
    { id: "4", title: t("moduleConfig.events.systemEvents.bulkInvite"), timestamp: "10:00 AM", type: "email", actor: "System" },
  ],
});

// ============= Church Module =============
// Focus: Member Engagement Hub (not just backend CRM)
export const getChurchConfig = (t: TFunction): ModuleConfig => ({
  id: "church",
  title: t("moduleConfig.church.title"),
  description: t("moduleConfig.church.description"),
  kpis: [
    { id: "members", label: t("moduleConfig.church.kpis.members"), value: "1,245", icon: Users, gradient: "from-primary to-flyn-purple-deep", onClick: () => console.log("View members") },
    { id: "attendance", label: t("moduleConfig.church.kpis.attendance"), value: "89%", icon: Heart, trend: { value: "+4% this week", positive: true }, gradient: "from-flyn-cyan to-primary", onClick: () => console.log("Open check-in") },
    { id: "donations", label: t("moduleConfig.church.kpis.donations"), value: "$12,450", icon: DollarSign, trend: { value: "Real-time", positive: true }, gradient: "from-status-active to-flyn-cyan" },
    { id: "engagement", label: t("moduleConfig.church.kpis.engagement"), value: "67%", icon: Activity, gradient: "from-flyn-purple-deep to-primary" },
  ],
  financialKPIIds: ["donations"], // Hidden from agents
  primaryAction: { id: "add-member", label: t("moduleConfig.church.actions.addMember"), icon: UserPlus },
  useAddInviteToggle: true,
  addInviteEntityType: "member",
  secondaryActions: [
    { id: "broadcast", label: t("moduleConfig.church.actions.broadcast"), icon: Send },
    { id: "create-event", label: t("moduleConfig.church.actions.createEvent"), icon: Calendar },
  ],
  aiActions: [
    { id: "ai-engagement", label: t("moduleConfig.church.actions.engagementReport"), icon: BarChart3 },
  ],
  tableTitle: t("moduleConfig.church.table.title"),
  columns: [
    { key: "name", label: t("moduleConfig.church.table.columns.name"), sortable: true },
    { key: "status", label: t("moduleConfig.church.table.columns.status"), sortable: true },
    { key: "discipleshipStage", label: t("moduleConfig.church.table.columns.discipleship"), sortable: true },
    { key: "ministryTier", label: t("moduleConfig.church.table.columns.ministryTier"), sortable: true },
    { key: "lastAttendance", label: t("moduleConfig.church.table.columns.lastAttendance"), sortable: true },
    { key: "givingCapacity", label: t("moduleConfig.church.table.columns.givingScore"), sortable: true },
  ],
  tableData: [
    { id: "1", name: "Sarah Johnson", status: "active", discipleshipStage: "Leader", ministryTier: "Core Team", lastAttendance: "Today", givingCapacity: "High" },
    { id: "2", name: "Michael Chen", status: "active", discipleshipStage: "Regular", ministryTier: "Volunteer", lastAttendance: "Last Sunday", givingCapacity: "Medium" },
    { id: "3", name: "Emily Williams", status: "inactive", discipleshipStage: "New Visitor", ministryTier: "Guest", lastAttendance: "3 weeks ago", givingCapacity: "Unknown" },
    { id: "4", name: "David Martinez", status: "active", discipleshipStage: "Regular", ministryTier: "Member", lastAttendance: "Last Sunday", givingCapacity: "Medium" },
    { id: "5", name: "Amanda Foster", status: "active", discipleshipStage: "Leader", ministryTier: "Core Team", lastAttendance: "Today", givingCapacity: "High" },
  ],
  supportsMultiCampus: true,
  campuses: [
    { id: "main", name: "Main Campus", location: "Downtown", memberCount: 850 },
    { id: "north", name: "North Campus", location: "Northside", memberCount: 320 },
    { id: "east", name: "East Campus", location: "Eastview", memberCount: 275 },
  ],
  analytics: [
    {
      id: "growth", title: t("moduleConfig.church.analytics.growth"), type: "bar", data: [
        { label: "Jan", value: 1180 }, { label: "Feb", value: 1195 }, { label: "Mar", value: 1220 }, { label: "Apr", value: 1245 }
      ]
    },
    {
      id: "giving", title: t("moduleConfig.church.analytics.giving"), type: "progress", data: [
        { label: "Capacity", value: 18000 }, { label: "Actual", value: 12450 }, { label: "Goal", value: 15000 }
      ]
    },
    {
      id: "smallgroups", title: t("moduleConfig.church.analytics.smallGroups"), type: "donut", data: [
        { label: "Active", value: 156 }, { label: "Occasional", value: 89 }, { label: "Inactive", value: 45 }
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: t("moduleConfig.church.aiInsights.atRisk"), description: t("moduleConfig.church.aiInsights.atRiskDesc"), type: "warning", priority: "high", actionLabel: "View Members" },
    { id: "2", title: t("moduleConfig.church.aiInsights.predictedGiving"), description: t("moduleConfig.church.aiInsights.predictedGivingDesc"), type: "trend" },
    { id: "3", title: t("moduleConfig.church.aiInsights.highCapacity"), description: t("moduleConfig.church.aiInsights.highCapacityDesc"), type: "suggestion" },
    { id: "4", title: t("moduleConfig.church.aiInsights.youthGrowth"), description: t("moduleConfig.church.aiInsights.youthGrowthDesc"), type: "success" },
  ],
  roleVisibility: {
    agent: { hiddenKPIIds: ["donations"], hideAnalytics: true, hideAIInsights: true },
    manager: { hiddenKPIIds: [] },
  },
  systemEvents: [
    { id: "1", title: t("moduleConfig.church.systemEvents.prayerRequest"), timestamp: "2:30 PM", type: "created", actor: "Michael Chen" },
    { id: "2", title: t("moduleConfig.church.systemEvents.donationReceived"), timestamp: "1:15 PM", type: "completed", actor: "Sarah Johnson" },
    { id: "3", title: t("moduleConfig.church.systemEvents.newMember"), timestamp: "11:00 AM", type: "created", actor: "System" },
    { id: "4", title: t("moduleConfig.church.systemEvents.titheReport"), timestamp: "9:00 AM", type: "completed", actor: "System" },
  ],
});

// ============= Coaches Module =============
// Focus: Coaching Operating System - Revenue, Retention, Session Management
export const getCoachesConfig = (t: TFunction): ModuleConfig => ({
  id: "coaches",
  title: t("moduleConfig.coaches.title"),
  description: t("moduleConfig.coaches.description"),
  kpis: [
    { id: "clients", label: t("moduleConfig.coaches.kpis.clients"), value: "156", icon: Users, gradient: "from-primary to-flyn-purple-deep" },
    { id: "sessions", label: t("moduleConfig.coaches.kpis.sessions"), value: "89", icon: Calendar, trend: { value: "MTD", positive: true }, gradient: "from-flyn-cyan to-primary" },
    { id: "revenue", label: t("moduleConfig.coaches.kpis.revenue"), value: "$34K", icon: DollarSign, gradient: "from-status-active to-flyn-cyan" },
    { id: "health", label: t("moduleConfig.coaches.kpis.health"), value: "8.4", icon: Activity, trend: { value: "Average", positive: true }, gradient: "from-flyn-purple-deep to-primary" },
  ],
  primaryAction: { id: "create-program", label: t("moduleConfig.coaches.actions.createProgram"), icon: BookOpen },
  secondaryActions: [
    { id: "book-session", label: t("moduleConfig.coaches.actions.bookSession"), icon: Calendar },
    { id: "message-client", label: t("moduleConfig.coaches.actions.messageClient"), icon: MessageSquare },
  ],
  aiActions: [
    { id: "ai-balance", label: t("moduleConfig.coaches.actions.workloadBalancing"), icon: Sparkles },
  ],
  tableTitle: t("moduleConfig.coaches.table.title"),
  showHealthStatus: true,
  supportsTabbedProfile: true,
  columns: [
    { key: "name", label: t("moduleConfig.coaches.table.columns.coachName"), sortable: true },
    { key: "healthStatus", label: t("moduleConfig.coaches.table.columns.health"), sortable: true },
    { key: "activePrograms", label: t("moduleConfig.coaches.table.columns.activePrograms"), sortable: true },
    { key: "successProbability", label: t("moduleConfig.coaches.table.columns.successProb"), sortable: true },
    { key: "nextSession", label: t("moduleConfig.coaches.table.columns.nextSession"), sortable: true },
  ],
  tableData: [
    { id: "1", name: "John Smith", activePrograms: 4, successProbability: "92%", nextSession: "Today, 3:00 PM", healthStatus: "green" },
    { id: "2", name: "Maria Garcia", activePrograms: 3, successProbability: "87%", nextSession: "Tomorrow, 10:00 AM", healthStatus: "green" },
    { id: "3", name: "David Lee", activePrograms: 5, successProbability: "68%", nextSession: "Today, 5:00 PM", healthStatus: "amber" },
    { id: "4", name: "Sarah Chen", activePrograms: 6, successProbability: "45%", nextSession: "Jan 10, 2:00 PM", healthStatus: "red" },
  ],
  financialKPIIds: ["revenue"],
  roleVisibility: {
    agent: { hiddenKPIIds: ["revenue", "health"], hideAnalytics: true, hideAIInsights: true },
  },
  analytics: [
    {
      id: "capacity", title: t("moduleConfig.coaches.analytics.capacity"), type: "bar", data: [
        { label: "John", value: 75 }, { label: "Maria", value: 60 }, { label: "David", value: 90 }, { label: "Sarah", value: 95 }
      ]
    },
    {
      id: "completion", title: t("moduleConfig.coaches.analytics.completion"), type: "progress", data: [
        { label: "Executive", value: 85 }, { label: "Life Coaching", value: 72 }, { label: "Career", value: 68 }
      ]
    },
    {
      id: "revenue", title: t("moduleConfig.coaches.analytics.revenue"), type: "bar", data: [
        { label: "Jan", value: 28000 }, { label: "Feb", value: 31000 }, { label: "Mar", value: 34000 }
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: t("moduleConfig.coaches.aiInsights.lowSuccess"), description: t("moduleConfig.coaches.aiInsights.lowSuccessDesc"), type: "warning", priority: "high", actionLabel: "Schedule Follow-up" },
    { id: "2", title: t("moduleConfig.coaches.aiInsights.capacityWarning"), description: t("moduleConfig.coaches.aiInsights.capacityWarningDesc"), type: "warning", priority: "medium", actionLabel: "Rebalance" },
    { id: "3", title: t("moduleConfig.coaches.aiInsights.highPerformer"), description: t("moduleConfig.coaches.aiInsights.highPerformerDesc"), type: "success" },
  ],
  systemEvents: [
    { id: "1", title: t("moduleConfig.coaches.systemEvents.notesUpdated"), timestamp: "4:30 PM", type: "updated", actor: "John Smith" },
    { id: "2", title: t("moduleConfig.coaches.systemEvents.milestone"), timestamp: "2:00 PM", type: "completed", actor: "System" },
    { id: "3", title: t("moduleConfig.coaches.systemEvents.newEnrollment"), timestamp: "11:45 AM", type: "created", actor: "Maria Garcia" },
    { id: "4", title: t("moduleConfig.coaches.systemEvents.feedback"), timestamp: "10:30 AM", type: "completed", actor: "Client" },
  ],
});

// ============= Freelancers Module =============
export const getFreelancersConfig = (t: TFunction): ModuleConfig => ({
  id: "freelancers",
  title: t("moduleConfig.freelancers.title"),
  description: t("moduleConfig.freelancers.description"),
  kpis: [
    { id: "projects", label: t("moduleConfig.freelancers.kpis.projects"), value: "8", icon: Briefcase, gradient: "from-primary to-flyn-purple-deep" },
    { id: "clients", label: t("moduleConfig.freelancers.kpis.clients"), value: "24", icon: Users, gradient: "from-flyn-cyan to-primary" },
    { id: "revenue", label: t("moduleConfig.freelancers.kpis.revenue"), value: "$18K", icon: DollarSign, gradient: "from-status-active to-flyn-cyan" },
    { id: "invoices", label: t("moduleConfig.freelancers.kpis.invoices"), value: "3", icon: FileText, gradient: "from-status-pending to-primary" },
  ],
  primaryAction: { id: "new-project", label: t("moduleConfig.freelancers.actions.newProject"), icon: Briefcase },
  secondaryActions: [
    { id: "invoice", label: t("moduleConfig.freelancers.actions.createInvoice"), icon: FileText },
  ],
  aiActions: [
    { id: "ai-estimate", label: t("moduleConfig.freelancers.actions.aiEstimate"), icon: Sparkles },
  ],
  tableTitle: t("moduleConfig.freelancers.table.title"),
  columns: [
    { key: "name", label: t("moduleConfig.freelancers.table.columns.project"), sortable: true },
    { key: "client", label: t("moduleConfig.freelancers.table.columns.client"), sortable: true },
    { key: "status", label: t("moduleConfig.freelancers.table.columns.status"), sortable: true },
    { key: "budget", label: t("moduleConfig.freelancers.table.columns.budget"), sortable: true },
    { key: "deadline", label: t("moduleConfig.freelancers.table.columns.deadline"), sortable: true },
  ],
  tableData: [
    { id: "1", name: "Website Redesign", client: "TechCorp", status: "in_progress", budget: "$5,000", deadline: "Jan 30" },
    { id: "2", name: "Mobile App", client: "StartupXYZ", status: "completed", budget: "$12,000", deadline: "Jan 15" },
    { id: "3", name: "Brand Identity", client: "LocalShop", status: "pending", budget: "$2,500", deadline: "Feb 10" },
    { id: "4", name: "API Integration", client: "Enterprise Co", status: "in_progress", budget: "$8,000", deadline: "Feb 20" },
  ],
  analytics: [
    {
      id: "income", title: t("moduleConfig.freelancers.analytics.income"), type: "bar", data: [
        { label: "Jan", value: 8500 }, { label: "Feb", value: 12000 }, { label: "Mar", value: 9800 }, { label: "Apr", value: 15000 }
      ]
    },
    {
      id: "projects", title: t("moduleConfig.freelancers.analytics.projectStatus"), type: "donut", data: [
        { label: "Active", value: 5 }, { label: "Completed", value: 12 }, { label: "Pending", value: 3 }
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: t("moduleConfig.freelancers.aiInsights.invoiceReminder"), description: t("moduleConfig.freelancers.aiInsights.invoiceReminderDesc"), type: "warning", priority: "high", actionLabel: "Send Reminder" },
    { id: "2", title: t("moduleConfig.freelancers.aiInsights.timelineRisk"), description: t("moduleConfig.freelancers.aiInsights.timelineRiskDesc"), type: "warning", priority: "medium" },
  ],
  systemEvents: [
    { id: "1", title: t("moduleConfig.freelancers.systemEvents.paymentReceived"), timestamp: "Today", type: "completed", actor: "TechCorp" },
    { id: "2", title: t("moduleConfig.freelancers.systemEvents.invoiceSent"), timestamp: "Yesterday", type: "email", actor: "You" },
    { id: "3", title: t("moduleConfig.freelancers.systemEvents.projectCreated"), timestamp: "2 days ago", type: "created" },
  ],
});

// ============= Module Registry =============
export const moduleRegistry: Record<string, (t: TFunction) => ModuleConfig> = {
  crm: getCrmConfig,
  hr: getHrConfig,
  events: getEventsConfig,
  church: getChurchConfig,
  coaches: getCoachesConfig,
  freelancers: getFreelancersConfig,
};

export const getModuleConfig = (moduleId: string, t: TFunction): ModuleConfig => {
  const configGetter = moduleRegistry[moduleId] || getCrmConfig;
  return configGetter(t);
};
