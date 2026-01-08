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
  columns: TableColumn<any>[];
  tableData: any[];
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
export const crmConfig: ModuleConfig = {
  id: "crm",
  title: "CRM",
  description: "Manage contacts, deals, and pipelines",
  kpis: [
    { id: "leads", label: "Total Leads", value: "1,234", icon: Users, gradient: "from-primary to-flyn-purple-deep" },
    { id: "qualified", label: "Qualified", value: "456", icon: Target, trend: { value: "+12% this week", positive: true }, gradient: "from-flyn-cyan to-primary" },
    { id: "deals", label: "Deals Won", value: "$89K", icon: DollarSign, gradient: "from-status-active to-flyn-cyan" },
    { id: "conversion", label: "Conversion", value: "24%", icon: TrendingUp, trend: { value: "+3.2%", positive: true }, gradient: "from-primary to-flyn-cyan" },
  ],
  primaryAction: { id: "add-lead", label: "Add Lead", icon: UserPlus },
  secondaryActions: [
    { id: "import", label: "Import", icon: Download },
  ],
  aiActions: [
    { id: "ai-suggest", label: "AI Suggestions", icon: Sparkles },
  ],
  tableTitle: "Leads",
  columns: [
    { key: "name", label: "Name", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "company", label: "Company", sortable: true },
    { key: "email", label: "Email" },
    { key: "lastContact", label: "Last Contact", sortable: true },
  ],
  tableData: [
    { id: "1", name: "Caroline Hall", status: "lead", company: "Erasmus", email: "caroline@erasmus.com", lastContact: "Today" },
    { id: "2", name: "James Wilson", status: "qualified", company: "TechCorp", email: "james@techcorp.com", lastContact: "Yesterday" },
    { id: "3", name: "Diana Morales", status: "active", company: "AdminPro", email: "diana@adminpro.com", lastContact: "2 days ago" },
    { id: "4", name: "Jacob Hawkins", status: "pending", company: "ClientCo", email: "jacob@clientco.com", lastContact: "1 week ago" },
  ],
  analytics: [
    { id: "pipeline", title: "Pipeline Value", type: "bar", data: [
      { label: "New", value: 45 }, { label: "Qualified", value: 32 }, { label: "Proposal", value: 18 }, { label: "Won", value: 12 }
    ]},
    { id: "sources", title: "Lead Sources", type: "donut", data: [
      { label: "Website", value: 35 }, { label: "Referral", value: 28 }, { label: "Social", value: 22 }, { label: "Other", value: 15 }
    ]},
    { id: "activity", title: "Activity This Week", type: "progress", data: [
      { label: "Emails", value: 145 }, { label: "Calls", value: 67 }, { label: "Meetings", value: 23 }
    ]},
  ],
  aiInsights: [
    { id: "1", title: "Follow up with Caroline Hall", description: "Last contact was 3 days ago. Engagement score is high.", type: "suggestion", priority: "high", actionLabel: "View Lead" },
    { id: "2", title: "Conversion rate trending up", description: "Your conversion rate increased by 3.2% compared to last month.", type: "trend" },
    { id: "3", title: "2 leads need attention", description: "These leads haven't been contacted in over 7 days.", type: "warning", priority: "medium" },
  ],
  systemEvents: [
    { id: "1", title: "Caroline Hall was emailed", timestamp: "2:15 PM", type: "email", actor: "Sarah" },
    { id: "2", title: "New lead added: James Wilson", timestamp: "11:20 AM", type: "created", actor: "System" },
    { id: "3", title: "Deal closed: TechCorp - $12,000", timestamp: "9:42 AM", type: "completed", actor: "Mike" },
    { id: "4", title: "Lead status updated to Qualified", timestamp: "Yesterday", type: "updated", actor: "Sarah" },
  ],
};

// ============= HR Module =============
export const hrConfig: ModuleConfig = {
  id: "hr",
  title: "HR",
  description: "Team and employee management",
  kpis: [
    { id: "employees", label: "Employees", value: "256", icon: Users, gradient: "from-primary to-flyn-purple-deep" },
    { id: "attendance", label: "Attendance", value: "94%", icon: UserCheck, gradient: "from-flyn-cyan to-primary" },
    { id: "leave", label: "Leave Requests", value: "8", icon: Clock, gradient: "from-status-pending to-flyn-cyan" },
    { id: "positions", label: "Open Positions", value: "12", icon: Briefcase, gradient: "from-status-active to-primary" },
  ],
  primaryAction: { id: "add-employee", label: "Add Employee", icon: UserPlus },
  secondaryActions: [
    { id: "payroll", label: "Run Payroll", icon: DollarSign },
  ],
  aiActions: [
    { id: "ai-schedule", label: "Smart Schedule", icon: Sparkles },
  ],
  tableTitle: "Employees",
  columns: [
    { key: "name", label: "Employee", sortable: true },
    { key: "department", label: "Department", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "role", label: "Role" },
  ],
  tableData: [
    { id: "1", name: "Tanner Wakefield", department: "Engineering", status: "present", role: "Project Manager" },
    { id: "2", name: "Jordan Chan", department: "Design", status: "present", role: "Product Designer" },
    { id: "3", name: "Emily Baker", department: "Marketing", status: "on_leave", role: "Copywriter" },
    { id: "4", name: "Logan Carter", department: "Engineering", status: "present", role: "Senior Developer" },
  ],
  analytics: [
    { id: "payroll", title: "Payroll Trend", type: "bar", data: [
      { label: "Jan", value: 28 }, { label: "Feb", value: 32 }, { label: "Mar", value: 35 }, { label: "Apr", value: 38 }, { label: "May", value: 45 }
    ]},
    { id: "departments", title: "By Department", type: "donut", data: [
      { label: "Engineering", value: 85 }, { label: "Design", value: 32 }, { label: "Marketing", value: 45 }, { label: "Sales", value: 38 }
    ]},
    { id: "attendance", title: "Attendance Rate", type: "progress", data: [
      { label: "This Week", value: 94 }, { label: "Last Week", value: 91 }, { label: "This Month", value: 93 }
    ]},
  ],
  aiInsights: [
    { id: "1", title: "Scheduling conflict detected", description: "3 team members are scheduled for the same meeting slot.", type: "warning", priority: "high", actionLabel: "Resolve" },
    { id: "2", title: "Performance reviews due", description: "12 employees have reviews due this week.", type: "suggestion", priority: "medium" },
  ],
  systemEvents: [
    { id: "1", title: "New training session scheduled", timestamp: "3:00 PM", type: "meeting", actor: "HR Team" },
    { id: "2", title: "Leave request approved: Emily Baker", timestamp: "2:30 PM", type: "completed", actor: "Manager" },
    { id: "3", title: "Policy document updated", timestamp: "11:00 AM", type: "updated", actor: "Admin" },
  ],
};

// ============= Events Module =============
// Focus: Conversion funnel and real-time registration tracking
export const eventsConfig: ModuleConfig = {
  id: "events",
  title: "Events",
  description: "Conversion funnel and real-time registration tracking",
  kpis: [
    { id: "registrations", label: "Total Registrations", value: "1,892", icon: Users, gradient: "from-primary to-flyn-purple-deep" },
    { id: "conversion", label: "Conversion Rate", value: "34%", icon: TrendingUp, trend: { value: "Invite-to-Attend", positive: true }, gradient: "from-flyn-cyan to-primary" },
    { id: "revenue", label: "Event Revenue", value: "$45K", icon: DollarSign, gradient: "from-status-active to-flyn-cyan" },
    { id: "checkedin", label: "Checked-in Guests", value: "156", icon: CheckCircle, gradient: "from-flyn-purple-deep to-primary", onClick: () => console.log("Open rapid check-in") },
  ],
  financialKPIIds: ["revenue"],
  primaryAction: { id: "create-event", label: "Create Event", icon: Calendar },
  useAddInviteToggle: true,
  addInviteEntityType: "guest",
  secondaryActions: [
    { id: "invite", label: "Invite Guests", icon: Send },
    { id: "export", label: "Export Attendee List", icon: Download },
  ],
  aiActions: [
    { id: "ai-draft", label: "Draft Event Description", icon: Sparkles },
  ],
  tableTitle: "Upcoming Events",
  columns: [
    { key: "name", label: "Event Name", sortable: true },
    { key: "dateTime", label: "Date/Time", sortable: true },
    { key: "capacityStatus", label: "Capacity Status", sortable: true },
    { key: "visibility", label: "Visibility", sortable: true },
  ],
  tableData: [
    { id: "1", name: "Winter Gala 2026", dateTime: "Jan 15, 7:00 PM", capacityStatus: "80% Full", visibility: "Public" },
    { id: "2", name: "Leadership Summit", dateTime: "Jan 22, 9:00 AM", capacityStatus: "45% Full", visibility: "Members-only" },
    { id: "3", name: "Community Mixer", dateTime: "Jan 28, 6:00 PM", capacityStatus: "95% Full", visibility: "Public" },
    { id: "4", name: "Private Workshop", dateTime: "Feb 5, 2:00 PM", capacityStatus: "60% Full", visibility: "Private" },
  ],
  analytics: [
    { id: "funnel", title: "Registration Funnel", type: "bar", data: [
      { label: "Invited", value: 5000 }, { label: "Viewed", value: 2800 }, { label: "Registered", value: 1892 }, { label: "Attended", value: 1450 }
    ]},
    { id: "channels", title: "Channel Performance", type: "donut", data: [
      { label: "Email", value: 45 }, { label: "SMS", value: 28 }, { label: "WhatsApp", value: 18 }, { label: "Direct", value: 9 }
    ]},
    { id: "velocity", title: "Daily Registration Velocity", type: "progress", data: [
      { label: "Today", value: 45 }, { label: "Yesterday", value: 38 }, { label: "This Week Avg", value: 42 }
    ]},
  ],
  roleVisibility: {
    agent: { hiddenKPIIds: ["revenue"], hideAnalytics: true, hideAIInsights: true },
  },
  aiInsights: [
    { id: "1", title: "Low RSVP rate for Winter Gala", description: "Suggesting an SMS reminder blast to boost registrations.", type: "warning", priority: "high", actionLabel: "Send SMS Blast" },
    { id: "2", title: "Estimated final attendance: 145 guests", description: "Based on current RSVP trends and historical show-up rates.", type: "trend" },
    { id: "3", title: "Optimal send time identified", description: "Reminders sent at 10 AM get 23% higher open rates.", type: "suggestion" },
  ],
  systemEvents: [
    { id: "1", title: "New RSVP: Winter Gala - Sarah Johnson", timestamp: "1:45 PM", type: "created", actor: "Sarah Johnson" },
    { id: "2", title: "Payment confirmed: $150 - Leadership Summit", timestamp: "12:30 PM", type: "completed", actor: "Mike Chen" },
    { id: "3", title: "Feedback submitted: Community Mixer", timestamp: "11:15 AM", type: "updated", actor: "Lisa Wang" },
    { id: "4", title: "Bulk invitation sent: 500 guests", timestamp: "10:00 AM", type: "email", actor: "System" },
  ],
};

// ============= Church Module =============
// Focus: Member Engagement Hub (not just backend CRM)
export const churchConfig: ModuleConfig = {
  id: "church",
  title: "Church & Community",
  description: "Member engagement hub for ministry and congregation",
  kpis: [
    { id: "members", label: "Total Members", value: "1,245", icon: Users, gradient: "from-primary to-flyn-purple-deep", onClick: () => console.log("View members") },
    { id: "attendance", label: "Attendance Rate", value: "89%", icon: Heart, trend: { value: "+4% this week", positive: true }, gradient: "from-flyn-cyan to-primary", onClick: () => console.log("Open check-in") },
    { id: "donations", label: "Monthly Donations", value: "$12,450", icon: DollarSign, trend: { value: "Real-time", positive: true }, gradient: "from-status-active to-flyn-cyan" },
    { id: "engagement", label: "Ministry Engagement", value: "67%", icon: Activity, gradient: "from-flyn-purple-deep to-primary" },
  ],
  financialKPIIds: ["donations"], // Hidden from agents
  primaryAction: { id: "add-member", label: "Add Member", icon: UserPlus },
  useAddInviteToggle: true,
  addInviteEntityType: "member",
  secondaryActions: [
    { id: "broadcast", label: "Send Broadcast", icon: Send },
    { id: "create-event", label: "Create Event", icon: Calendar },
  ],
  aiActions: [
    { id: "ai-engagement", label: "Generate Engagement Report", icon: BarChart3 },
  ],
  tableTitle: "Member Directory",
  columns: [
    { key: "name", label: "Name", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "discipleshipStage", label: "Discipleship Stage", sortable: true },
    { key: "ministryTier", label: "Ministry Tier", sortable: true },
    { key: "lastAttendance", label: "Last Attendance", sortable: true },
    { key: "givingCapacity", label: "Giving Score", sortable: true },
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
    { id: "growth", title: "Growth Trends", type: "bar", data: [
      { label: "Jan", value: 1180 }, { label: "Feb", value: 1195 }, { label: "Mar", value: 1220 }, { label: "Apr", value: 1245 }
    ]},
    { id: "giving", title: "Giving Capacity vs Actual", type: "progress", data: [
      { label: "Capacity", value: 18000 }, { label: "Actual", value: 12450 }, { label: "Goal", value: 15000 }
    ]},
    { id: "smallgroups", title: "Small Group Attendance", type: "donut", data: [
      { label: "Active", value: 156 }, { label: "Occasional", value: 89 }, { label: "Inactive", value: 45 }
    ]},
  ],
  aiInsights: [
    { id: "1", title: "3 members at risk of disengaging", description: "Based on attendance patterns, Emily Williams and 2 others haven't attended in 3+ weeks.", type: "warning", priority: "high", actionLabel: "View Members" },
    { id: "2", title: "Predicted giving for next month: $12K", description: "Based on historical trends and current engagement levels.", type: "trend" },
    { id: "3", title: "Giving capacity score: High for 45 members", description: "Consider targeted stewardship outreach for these households.", type: "suggestion" },
    { id: "4", title: "Youth ministry growing", description: "Youth attendance up 15% this month. Consider expanding programs.", type: "success" },
  ],
  roleVisibility: {
    agent: { hiddenKPIIds: ["donations"], hideAnalytics: true, hideAIInsights: true },
    manager: { hiddenKPIIds: [] },
  },
  systemEvents: [
    { id: "1", title: "New prayer request from Michael Chen", timestamp: "2:30 PM", type: "created", actor: "Michael Chen" },
    { id: "2", title: "Donation received: $250 - Sarah Johnson", timestamp: "1:15 PM", type: "completed", actor: "Sarah Johnson" },
    { id: "3", title: "New member sign-up: Amanda Foster", timestamp: "11:00 AM", type: "created", actor: "System" },
    { id: "4", title: "Weekly tithe report generated", timestamp: "9:00 AM", type: "completed", actor: "System" },
  ],
};

// ============= Coaches Module =============
// Focus: Coaching Operating System - Revenue, Retention, Session Management
export const coachesConfig: ModuleConfig = {
  id: "coaches",
  title: "Coaches",
  description: "Coaching operating system for revenue, retention, and sessions",
  kpis: [
    { id: "clients", label: "Active Clients", value: "156", icon: Users, gradient: "from-primary to-flyn-purple-deep" },
    { id: "sessions", label: "Sessions Completed", value: "89", icon: Calendar, trend: { value: "MTD", positive: true }, gradient: "from-flyn-cyan to-primary" },
    { id: "revenue", label: "Total Revenue", value: "$34K", icon: DollarSign, gradient: "from-status-active to-flyn-cyan" },
    { id: "health", label: "Coach Health Score", value: "8.4", icon: Activity, trend: { value: "Average", positive: true }, gradient: "from-flyn-purple-deep to-primary" },
  ],
  primaryAction: { id: "create-program", label: "Create Program", icon: BookOpen },
  secondaryActions: [
    { id: "book-session", label: "Book Session", icon: Calendar },
    { id: "message-client", label: "Message Client", icon: MessageSquare },
  ],
  aiActions: [
    { id: "ai-balance", label: "Coach Workload Balancing", icon: Sparkles },
  ],
  tableTitle: "Coach & Client Roster",
  showHealthStatus: true,
  supportsTabbedProfile: true,
  columns: [
    { key: "name", label: "Coach Name", sortable: true },
    { key: "healthStatus", label: "Health", sortable: true },
    { key: "activePrograms", label: "Active Programs", sortable: true },
    { key: "successProbability", label: "Client Success Probability", sortable: true },
    { key: "nextSession", label: "Next Scheduled Session", sortable: true },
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
    { id: "capacity", title: "Session Volume vs Capacity", type: "bar", data: [
      { label: "John", value: 75 }, { label: "Maria", value: 60 }, { label: "David", value: 90 }, { label: "Sarah", value: 95 }
    ]},
    { id: "completion", title: "Program Completion Rates", type: "progress", data: [
      { label: "Executive", value: 85 }, { label: "Life Coaching", value: 72 }, { label: "Career", value: 68 }
    ]},
    { id: "revenue", title: "Revenue Trends", type: "bar", data: [
      { label: "Jan", value: 28000 }, { label: "Feb", value: 31000 }, { label: "Mar", value: 34000 }
    ]},
  ],
  aiInsights: [
    { id: "1", title: "Client X has low success probability", description: "Sarah Chen's client 'Alex Rivera' shows declining engagement. Suggest immediate follow-up.", type: "warning", priority: "high", actionLabel: "Schedule Follow-up" },
    { id: "2", title: "Coach David Lee at 90% capacity", description: "Consider redistributing 2 clients to maintain quality of service.", type: "warning", priority: "medium", actionLabel: "Rebalance" },
    { id: "3", title: "High performer: Maria Garcia", description: "87% client success rate with excellent retention. Consider for mentor role.", type: "success" },
  ],
  systemEvents: [
    { id: "1", title: "Session notes updated: John Smith + Client B", timestamp: "4:30 PM", type: "updated", actor: "John Smith" },
    { id: "2", title: "Milestone achieved: Alex completed Week 8", timestamp: "2:00 PM", type: "completed", actor: "System" },
    { id: "3", title: "New program enrollment: Leadership Mastery", timestamp: "11:45 AM", type: "created", actor: "Maria Garcia" },
    { id: "4", title: "Session feedback submitted: 5 stars", timestamp: "10:30 AM", type: "completed", actor: "Client" },
  ],
};

// ============= Freelancers Module =============
export const freelancersConfig: ModuleConfig = {
  id: "freelancers",
  title: "Freelancers",
  description: "Projects and invoicing",
  kpis: [
    { id: "projects", label: "Active Projects", value: "8", icon: Briefcase, gradient: "from-primary to-flyn-purple-deep" },
    { id: "clients", label: "Total Clients", value: "24", icon: Users, gradient: "from-flyn-cyan to-primary" },
    { id: "revenue", label: "Revenue MTD", value: "$18K", icon: DollarSign, gradient: "from-status-active to-flyn-cyan" },
    { id: "invoices", label: "Pending Invoices", value: "3", icon: FileText, gradient: "from-status-pending to-primary" },
  ],
  primaryAction: { id: "new-project", label: "New Project", icon: Briefcase },
  secondaryActions: [
    { id: "invoice", label: "Create Invoice", icon: FileText },
  ],
  aiActions: [
    { id: "ai-estimate", label: "AI Estimate", icon: Sparkles },
  ],
  tableTitle: "Projects",
  columns: [
    { key: "name", label: "Project", sortable: true },
    { key: "client", label: "Client", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "budget", label: "Budget", sortable: true },
    { key: "deadline", label: "Deadline", sortable: true },
  ],
  tableData: [
    { id: "1", name: "Website Redesign", client: "TechCorp", status: "in_progress", budget: "$5,000", deadline: "Jan 30" },
    { id: "2", name: "Mobile App", client: "StartupXYZ", status: "completed", budget: "$12,000", deadline: "Jan 15" },
    { id: "3", name: "Brand Identity", client: "LocalShop", status: "pending", budget: "$2,500", deadline: "Feb 10" },
    { id: "4", name: "API Integration", client: "Enterprise Co", status: "in_progress", budget: "$8,000", deadline: "Feb 20" },
  ],
  analytics: [
    { id: "income", title: "Income This Year", type: "bar", data: [
      { label: "Jan", value: 8500 }, { label: "Feb", value: 12000 }, { label: "Mar", value: 9800 }, { label: "Apr", value: 15000 }
    ]},
    { id: "projects", title: "Project Status", type: "donut", data: [
      { label: "Active", value: 5 }, { label: "Completed", value: 12 }, { label: "Pending", value: 3 }
    ]},
  ],
  aiInsights: [
    { id: "1", title: "Invoice reminder", description: "Invoice #1234 is overdue by 5 days. Consider sending a reminder.", type: "warning", priority: "high", actionLabel: "Send Reminder" },
    { id: "2", title: "Project timeline at risk", description: "API Integration deadline is in 5 days. 40% remaining.", type: "warning", priority: "medium" },
  ],
  systemEvents: [
    { id: "1", title: "Payment received: $5,000", timestamp: "Today", type: "completed", actor: "TechCorp" },
    { id: "2", title: "Invoice #1245 sent", timestamp: "Yesterday", type: "email", actor: "You" },
    { id: "3", title: "New project created: Brand Identity", timestamp: "2 days ago", type: "created" },
  ],
};

// ============= Module Registry =============
export const moduleRegistry: Record<string, ModuleConfig> = {
  crm: crmConfig,
  hr: hrConfig,
  events: eventsConfig,
  church: churchConfig,
  coaches: coachesConfig,
  freelancers: freelancersConfig,
};

export const getModuleConfig = (moduleId: string): ModuleConfig => {
  return moduleRegistry[moduleId] || crmConfig;
};
