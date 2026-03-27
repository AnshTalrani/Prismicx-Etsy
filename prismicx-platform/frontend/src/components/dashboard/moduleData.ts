import { Users, TrendingUp, Clock, DollarSign, Calendar, Briefcase, UserCheck, FileText, Phone, Mail, Target, Award, Heart, BookOpen, Building, GraduationCap } from "lucide-react";
import type { TeamMember } from "./TeamMemberCard";
import type { Notice } from "./NoticeCard";
import type { Activity } from "./ActivityFeed";
import type { Contact } from "./ContactCard";
import type { Column } from "./DataTable";

// ============= CRM Module =============
export const crmContacts: Contact[] = [
  {
    id: "1",
    name: "Caroline Hall",
    status: "lead",
    subtitle: "Marketing Qualified",
    email: "caroline.hall@example.com",
    phone: "+1 234 567 890",
    company: "Erasmus",
    role: "Marketing Manager",
    location: "New York, NY",
    source: "Referral",
    score: 82,
    industry: "Software",
  },
  {
    id: "2",
    name: "James Wilson",
    status: "qualified",
    subtitle: "Sales Qualified",
    email: "james.wilson@techcorp.com",
    phone: "+1 555 123 456",
    company: "TechCorp",
    role: "VP of Sales",
    location: "San Francisco, CA",
    source: "Website",
    score: 91,
    industry: "Technology",
  },
];

export const crmActivities: Activity[] = [
  { id: "1", title: "Caroline Hall was emailed", time: "2:15 PM", type: "email" },
  { id: "2", title: "Ethan Carter added a note", description: "Called this lead today - will follow up next week", time: "11:20 AM", type: "note" },
  { id: "3", title: "Caroline Hall was contacted via WhatsApp", time: "9:42 AM", type: "message" },
];

export const crmTableData = [
  { name: "Diana Morales", status: "active", role: "Administrator", email: "diana@company.com", lastContact: "Today" },
  { name: "Jacob Hawkins", status: "pending", role: "Customer", email: "jacob@client.com", lastContact: "Yesterday" },
  { name: "Leslie Soto", status: "error", role: "Payment Review", email: "leslie@review.com", lastContact: "3 days ago" },
  { name: "Michael Chen", status: "qualified", role: "Lead", email: "michael@prospect.com", lastContact: "1 week ago" },
];

export const crmColumns: Column<typeof crmTableData[0]>[] = [
  { key: "name", label: "Name" },
  { key: "status", label: "Status", render: (v) => v },
  { key: "role", label: "Role" },
  { key: "email", label: "Email" },
  { key: "lastContact", label: "Last Contact" },
];

export const crmStats = [
  { label: "Total Leads", value: "1,234", icon: Users, gradient: "from-primary to-prismicx-primary-deep" },
  { label: "Qualified", value: "456", icon: Target, trend: { value: "+12% this week", positive: true }, gradient: "from-prismicx-accent to-primary" },
  { label: "Deals Won", value: "$89K", icon: DollarSign, gradient: "from-status-active to-prismicx-accent" },
  { label: "Conversion", value: "24%", icon: TrendingUp, trend: { value: "+3.2%", positive: true }, gradient: "from-primary to-prismicx-accent" },
];

// ============= HR Module =============
export const hrTeamMembers: TeamMember[] = [
  { id: "1", name: "Tanner Wakefield", role: "Project Manager", status: "online" },
  { id: "2", name: "Jordan Chan", role: "Product Designer", status: "online" },
  { id: "3", name: "Emily Baker", role: "Copywriter", status: "busy" },
  { id: "4", name: "Logan Carter", role: "Engineer", status: "offline" },
];

export const hrNotices: Notice[] = [
  { id: "1", title: "New Training Session", description: "Learn more", type: "training" },
  { id: "2", title: "Policy Update", description: "New Hiring Policy", type: "policy" },
  { id: "3", title: "New Hiring Policy", description: "Learn more", type: "policy" },
  { id: "4", title: "Upcoming Holiday", description: "Confirmations", type: "holiday" },
];

export const hrPayrollData = [
  { label: "Jan", value: 28 },
  { label: "Feb", value: 32 },
  { label: "Apr", value: 35 },
  { label: "Apr", value: 38 },
  { label: "May", value: 45 },
];

export const hrTableData = [
  { name: "Sarah Johnson", department: "Engineering", status: "present", role: "Senior Developer" },
  { name: "Mike Peters", department: "Design", status: "on_leave", role: "UI Designer" },
  { name: "Anna Williams", department: "Marketing", status: "present", role: "Marketing Lead" },
  { name: "Tom Brown", department: "Sales", status: "absent", role: "Account Executive" },
];

export const hrColumns: Column<typeof hrTableData[0]>[] = [
  { key: "name", label: "Employee" },
  { key: "department", label: "Department" },
  { key: "status", label: "Status", render: (v) => v },
  { key: "role", label: "Role" },
];

export const hrStats = [
  { label: "Employees", value: "256", icon: Users, gradient: "from-primary to-prismicx-primary-deep", featured: true },
  { label: "Attendance", value: "94%", icon: UserCheck, gradient: "from-prismicx-accent to-primary" },
  { label: "Leave Requests", value: "8", icon: Clock, gradient: "from-status-pending to-prismicx-accent" },
  { label: "Open Positions", value: "12", icon: Briefcase, gradient: "from-status-active to-primary" },
];

// ============= Events Module =============
export const eventsTableData = [
  { name: "Tech Conference 2026", date: "Jan 15, 2026", status: "registered", attendees: 234, venue: "Convention Center" },
  { name: "Product Launch", date: "Jan 20, 2026", status: "scheduled", attendees: 89, venue: "Main Office" },
  { name: "Team Building", date: "Jan 25, 2026", status: "pending", attendees: 45, venue: "Outdoor Park" },
  { name: "Workshop Series", date: "Feb 1, 2026", status: "draft", attendees: 0, venue: "Training Room" },
];

export const eventsColumns: Column<typeof eventsTableData[0]>[] = [
  { key: "name", label: "Event Name" },
  { key: "date", label: "Date" },
  { key: "status", label: "Status", render: (v) => v },
  { key: "attendees", label: "Attendees" },
  { key: "venue", label: "Venue" },
];

export const eventsStats = [
  { label: "Total Events", value: "24", icon: Calendar, gradient: "from-prismicx-accent to-primary" },
  { label: "Attendees", value: "1,892", icon: Users, gradient: "from-primary to-prismicx-primary-deep" },
  { label: "This Week", value: "5", icon: Clock, gradient: "from-status-active to-prismicx-accent" },
  { label: "Revenue", value: "$45K", icon: DollarSign, gradient: "from-prismicx-primary-deep to-primary" },
];

// ============= Church Module =============
export const churchTableData = [
  { name: "Sunday Service", date: "Weekly", status: "active", attendance: 450, ministry: "Worship" },
  { name: "Youth Group", date: "Fridays", status: "active", attendance: 78, ministry: "Youth" },
  { name: "Bible Study", date: "Wednesdays", status: "active", attendance: 35, ministry: "Education" },
  { name: "Community Outreach", date: "Monthly", status: "scheduled", attendance: 120, ministry: "Missions" },
];

export const churchColumns: Column<typeof churchTableData[0]>[] = [
  { key: "name", label: "Program" },
  { key: "date", label: "Schedule" },
  { key: "status", label: "Status", render: (v) => v },
  { key: "attendance", label: "Attendance" },
  { key: "ministry", label: "Ministry" },
];

export const churchStats = [
  { label: "Members", value: "1,245", icon: Users, gradient: "from-amber-500 to-orange-500" },
  { label: "Attendance", value: "89%", icon: Heart, gradient: "from-pink-500 to-rose-500" },
  { label: "Ministries", value: "12", icon: Building, gradient: "from-primary to-prismicx-accent" },
  { label: "Donations", value: "$12K", icon: DollarSign, gradient: "from-status-active to-prismicx-accent" },
];

// ============= Coaches Module =============
export const coachesTableData = [
  { name: "John Smith", status: "active", sessions: 24, clients: 8, specialty: "Executive Coaching" },
  { name: "Maria Garcia", status: "active", sessions: 18, clients: 6, specialty: "Life Coaching" },
  { name: "David Lee", status: "pending", sessions: 12, clients: 4, specialty: "Career Coaching" },
  { name: "Sarah Chen", status: "inactive", sessions: 45, clients: 12, specialty: "Health & Wellness" },
];

export const coachesColumns: Column<typeof coachesTableData[0]>[] = [
  { key: "name", label: "Coach" },
  { key: "status", label: "Status", render: (v) => v },
  { key: "sessions", label: "Sessions" },
  { key: "clients", label: "Clients" },
  { key: "specialty", label: "Specialty" },
];

export const coachesStats = [
  { label: "Active Coaches", value: "18", icon: GraduationCap, gradient: "from-pink-500 to-rose-500" },
  { label: "Total Clients", value: "156", icon: Users, gradient: "from-primary to-prismicx-accent" },
  { label: "Sessions/Week", value: "89", icon: Calendar, gradient: "from-prismicx-accent to-primary" },
  { label: "Revenue", value: "$34K", icon: DollarSign, gradient: "from-status-active to-prismicx-primary-deep" },
];

// ============= Freelancers Module =============
export const freelancersTableData = [
  { name: "Website Redesign", client: "TechCorp", status: "in_progress", budget: "$5,000", deadline: "Jan 30" },
  { name: "Mobile App", client: "StartupXYZ", status: "completed", budget: "$12,000", deadline: "Jan 15" },
  { name: "Brand Identity", client: "LocalShop", status: "pending", budget: "$2,500", deadline: "Feb 10" },
  { name: "API Integration", client: "Enterprise Co", status: "in_progress", budget: "$8,000", deadline: "Feb 20" },
];

export const freelancersColumns: Column<typeof freelancersTableData[0]>[] = [
  { key: "name", label: "Project" },
  { key: "client", label: "Client" },
  { key: "status", label: "Status", render: (v) => v },
  { key: "budget", label: "Budget" },
  { key: "deadline", label: "Deadline" },
];

export const freelancersStats = [
  { label: "Active Projects", value: "8", icon: Briefcase, gradient: "from-indigo-500 to-violet-500" },
  { label: "Total Clients", value: "24", icon: Users, gradient: "from-primary to-prismicx-accent" },
  { label: "Revenue MTD", value: "$18K", icon: DollarSign, gradient: "from-status-active to-prismicx-accent" },
  { label: "Pending Invoices", value: "3", icon: FileText, gradient: "from-status-pending to-primary" },
];

// Module configuration mapping
export const moduleDataConfig = {
  crm: {
    stats: crmStats,
    tableData: crmTableData,
    columns: crmColumns,
    contacts: crmContacts,
    activities: crmActivities,
    showContactCard: true,
  },
  hr: {
    stats: hrStats,
    tableData: hrTableData,
    columns: hrColumns,
    teamMembers: hrTeamMembers,
    notices: hrNotices,
    payrollData: hrPayrollData,
    showTeamAndNotices: true,
  },
  events: {
    stats: eventsStats,
    tableData: eventsTableData,
    columns: eventsColumns,
  },
  church: {
    stats: churchStats,
    tableData: churchTableData,
    columns: churchColumns,
  },
  coaches: {
    stats: coachesStats,
    tableData: coachesTableData,
    columns: coachesColumns,
  },
  freelancers: {
    stats: freelancersStats,
    tableData: freelancersTableData,
    columns: freelancersColumns,
  },
};
