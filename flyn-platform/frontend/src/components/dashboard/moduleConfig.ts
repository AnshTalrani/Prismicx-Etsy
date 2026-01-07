import {
  Users, TrendingUp, Clock, DollarSign, Calendar, Briefcase,
  UserCheck, FileText, Target, Heart, Building, GraduationCap,
  Mail, Phone, Sparkles, UserPlus, Download
} from "lucide-react";
import type { KPI } from "./KPIStrip";
import type { ActionItem } from "./ActionBar";
import type { AIInsight } from "./AIInsightPanel";
import type { SystemEvent } from "./SystemFeed";
import type { TableColumn } from "./EnhancedDataTable";

// ============= Base Module Configuration Interface =============
export interface ModuleConfig {
  id: string;
  title: string;
  description: string;
  /** Layer 1: KPIs (3-6 required) */
  kpis: KPI[];
  /** Layer 2: Actions */
  primaryAction: ActionItem;
  secondaryActions?: ActionItem[];
  aiActions?: ActionItem[];
  /** Layer 3: Table configuration */
  tableTitle?: string;
  columns: TableColumn<any>[];
  tableData: any[];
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
export const eventsConfig: ModuleConfig = {
  id: "events",
  title: "Events",
  description: "Event management and RSVPs",
  kpis: [
    { id: "total", label: "Total Events", value: "24", icon: Calendar, gradient: "from-flyn-cyan to-primary" },
    { id: "attendees", label: "Attendees", value: "1,892", icon: Users, gradient: "from-primary to-flyn-purple-deep" },
    { id: "thisweek", label: "This Week", value: "5", icon: Clock, gradient: "from-status-active to-flyn-cyan" },
    { id: "revenue", label: "Revenue", value: "$45K", icon: DollarSign, gradient: "from-flyn-purple-deep to-primary" },
  ],
  primaryAction: { id: "create-event", label: "Create Event", icon: Calendar },
  secondaryActions: [
    { id: "calendar", label: "Calendar View" },
  ],
  aiActions: [
    { id: "ai-optimize", label: "Optimize Schedule", icon: Sparkles },
  ],
  tableTitle: "Upcoming Events",
  columns: [
    { key: "name", label: "Event Name", sortable: true },
    { key: "date", label: "Date", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "attendees", label: "Attendees", sortable: true },
    { key: "venue", label: "Venue" },
  ],
  tableData: [
    { id: "1", name: "Tech Conference 2026", date: "Jan 15, 2026", status: "registered", attendees: 234, venue: "Convention Center" },
    { id: "2", name: "Product Launch", date: "Jan 20, 2026", status: "scheduled", attendees: 89, venue: "Main Office" },
    { id: "3", name: "Team Building", date: "Jan 25, 2026", status: "pending", attendees: 45, venue: "Outdoor Park" },
    { id: "4", name: "Workshop Series", date: "Feb 1, 2026", status: "draft", attendees: 0, venue: "Training Room" },
  ],
  analytics: [
    { id: "attendance", title: "Attendance Trend", type: "bar", data: [
      { label: "Jan", value: 450 }, { label: "Feb", value: 380 }, { label: "Mar", value: 520 }, { label: "Apr", value: 410 }
    ]},
    { id: "types", title: "Event Types", type: "donut", data: [
      { label: "Conference", value: 8 }, { label: "Workshop", value: 6 }, { label: "Social", value: 5 }, { label: "Training", value: 5 }
    ]},
  ],
  aiInsights: [
    { id: "1", title: "Optimal timing suggestion", description: "Based on past data, Tuesday events get 23% higher attendance.", type: "suggestion" },
  ],
  systemEvents: [
    { id: "1", title: "New RSVP: Tech Conference", timestamp: "1:45 PM", type: "created", actor: "John Smith" },
    { id: "2", title: "Event reminder sent", timestamp: "10:00 AM", type: "notification" },
  ],
};

// ============= Church Module =============
export const churchConfig: ModuleConfig = {
  id: "church",
  title: "Church",
  description: "Ministry and congregation tools",
  kpis: [
    { id: "members", label: "Members", value: "1,245", icon: Users, gradient: "from-primary to-flyn-purple-deep" },
    { id: "attendance", label: "Attendance", value: "89%", icon: Heart, gradient: "from-flyn-cyan to-primary" },
    { id: "ministries", label: "Ministries", value: "12", icon: Building, gradient: "from-status-active to-flyn-cyan" },
    { id: "donations", label: "Donations", value: "$12K", icon: DollarSign, gradient: "from-flyn-purple-deep to-primary" },
  ],
  primaryAction: { id: "add-member", label: "Add Member", icon: UserPlus },
  secondaryActions: [
    { id: "announcements", label: "Announcements" },
  ],
  aiActions: [
    { id: "ai-outreach", label: "Smart Outreach", icon: Sparkles },
  ],
  tableTitle: "Programs",
  columns: [
    { key: "name", label: "Program", sortable: true },
    { key: "date", label: "Schedule", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "attendance", label: "Attendance", sortable: true },
    { key: "ministry", label: "Ministry" },
  ],
  tableData: [
    { id: "1", name: "Sunday Service", date: "Weekly", status: "active", attendance: 450, ministry: "Worship" },
    { id: "2", name: "Youth Group", date: "Fridays", status: "active", attendance: 78, ministry: "Youth" },
    { id: "3", name: "Bible Study", date: "Wednesdays", status: "active", attendance: 35, ministry: "Education" },
    { id: "4", name: "Community Outreach", date: "Monthly", status: "scheduled", attendance: 120, ministry: "Missions" },
  ],
  analytics: [
    { id: "giving", title: "Giving Trend", type: "bar", data: [
      { label: "Jan", value: 12000 }, { label: "Feb", value: 11500 }, { label: "Mar", value: 13200 }, { label: "Apr", value: 14000 }
    ]},
    { id: "ministries", title: "Ministry Participation", type: "donut", data: [
      { label: "Worship", value: 120 }, { label: "Youth", value: 78 }, { label: "Outreach", value: 95 }, { label: "Education", value: 65 }
    ]},
  ],
  aiInsights: [
    { id: "1", title: "Member engagement opportunity", description: "15 members haven't attended in 3 weeks. Consider outreach.", type: "suggestion", priority: "medium" },
  ],
  systemEvents: [
    { id: "1", title: "New member registered: Sarah Johnson", timestamp: "Sunday", type: "created" },
    { id: "2", title: "Weekly bulletin published", timestamp: "Saturday", type: "completed" },
  ],
};

// ============= Coaches Module =============
export const coachesConfig: ModuleConfig = {
  id: "coaches",
  title: "Coaches",
  description: "Coaching and client sessions",
  kpis: [
    { id: "coaches", label: "Active Coaches", value: "18", icon: GraduationCap, gradient: "from-primary to-flyn-purple-deep" },
    { id: "clients", label: "Total Clients", value: "156", icon: Users, gradient: "from-flyn-cyan to-primary" },
    { id: "sessions", label: "Sessions/Week", value: "89", icon: Calendar, gradient: "from-status-active to-flyn-cyan" },
    { id: "revenue", label: "Revenue", value: "$34K", icon: DollarSign, gradient: "from-flyn-purple-deep to-primary" },
  ],
  primaryAction: { id: "schedule", label: "Schedule Session", icon: Calendar },
  secondaryActions: [
    { id: "add-client", label: "Add Client", icon: UserPlus },
  ],
  aiActions: [
    { id: "ai-match", label: "AI Matching", icon: Sparkles },
  ],
  tableTitle: "Coaches",
  columns: [
    { key: "name", label: "Coach", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "sessions", label: "Sessions", sortable: true },
    { key: "clients", label: "Clients", sortable: true },
    { key: "specialty", label: "Specialty" },
  ],
  tableData: [
    { id: "1", name: "John Smith", status: "active", sessions: 24, clients: 8, specialty: "Executive Coaching" },
    { id: "2", name: "Maria Garcia", status: "active", sessions: 18, clients: 6, specialty: "Life Coaching" },
    { id: "3", name: "David Lee", status: "pending", sessions: 12, clients: 4, specialty: "Career Coaching" },
    { id: "4", name: "Sarah Chen", status: "inactive", sessions: 45, clients: 12, specialty: "Health & Wellness" },
  ],
  analytics: [
    { id: "sessions", title: "Sessions This Month", type: "bar", data: [
      { label: "Week 1", value: 22 }, { label: "Week 2", value: 28 }, { label: "Week 3", value: 25 }, { label: "Week 4", value: 14 }
    ]},
    { id: "specialties", title: "By Specialty", type: "donut", data: [
      { label: "Executive", value: 35 }, { label: "Life", value: 28 }, { label: "Career", value: 22 }, { label: "Wellness", value: 15 }
    ]},
  ],
  aiInsights: [
    { id: "1", title: "Client-coach match found", description: "New client profile matches John Smith's expertise.", type: "success", actionLabel: "Review Match" },
  ],
  systemEvents: [
    { id: "1", title: "Session completed: John Smith + Client A", timestamp: "4:00 PM", type: "completed" },
    { id: "2", title: "New session booked", timestamp: "2:30 PM", type: "meeting", actor: "Maria Garcia" },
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
