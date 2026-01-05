import { motion } from "framer-motion";
import { useParams } from "react-router-dom";
import { Search, Plus, Filter } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  StatCard,
  FeaturedStat,
  DataTable,
  renderStatusBadge,
  TeamList,
  NoticeList,
  ActivityFeed,
  ContactCard,
  ContactInfoPanel,
  SimpleBarChart,
} from "@/components/dashboard";
import { moduleDataConfig } from "@/components/dashboard/moduleData";

const moduleConfig: Record<string, { title: string; description: string; color: string }> = {
  crm: {
    title: "CRM",
    description: "Manage contacts, deals, and pipelines",
    color: "from-violet-500 to-purple-600",
  },
  events: {
    title: "Events",
    description: "Event management and RSVPs",
    color: "from-blue-500 to-cyan-500",
  },
  hr: {
    title: "HR",
    description: "Team and employee management",
    color: "from-emerald-500 to-teal-500",
  },
  church: {
    title: "Church",
    description: "Ministry and congregation tools",
    color: "from-amber-500 to-orange-500",
  },
  coaches: {
    title: "Coaches",
    description: "Coaching and client sessions",
    color: "from-pink-500 to-rose-500",
  },
  freelancers: {
    title: "Freelancers",
    description: "Projects and invoicing",
    color: "from-indigo-500 to-violet-500",
  },
};

const DashboardModule = () => {
  const { module } = useParams<{ module: string }>();
  const moduleKey = module || "crm";
  const config = moduleConfig[moduleKey] || moduleConfig.crm;
  const data = moduleDataConfig[moduleKey as keyof typeof moduleDataConfig];

  // Add status badge renderer to columns
  const columnsWithRenderer = data?.columns?.map((col) => {
    if (col.key === "status") {
      return {
        ...col,
        render: (value: string) => renderStatusBadge(value),
      };
    }
    return col;
  });

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">{config.title}</h1>
            <p className="text-muted-foreground mt-1">{config.description}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search..." className="pl-10 w-64" />
            </div>
            <Button variant="secondary">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button className="flyn-button-gradient">
              <Plus className="h-4 w-4 mr-2" />
              Add New
            </Button>
          </div>
        </motion.div>

        {/* HR-specific layout */}
        {moduleKey === "hr" && data && "showTeamAndNotices" in data && (
          <>
            {/* Overview + Team row */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {/* Overview */}
              <Card className="lg:col-span-2 border-0 flyn-card">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-4">Overview</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <FeaturedStat label="Employees" value="256" gradient="from-primary to-flyn-purple-deep" />
                    <div className="flex flex-col gap-4">
                      <StatCard label="Attendance" value="94%" compact />
                      <StatCard label="Leave Requests" value="8" compact />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Team */}
              <Card className="border-0 flyn-card">
                <CardContent className="p-6">
                  {"teamMembers" in data && <TeamList members={data.teamMembers} />}
                </CardContent>
              </Card>
            </motion.div>

            {/* Payroll + Notices */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {"payrollData" in data && (
                <SimpleBarChart
                  data={data.payrollData}
                  title="Payroll"
                  actionLabel="Manage Payroll"
                />
              )}
              <Card className="border-0 flyn-card">
                <CardContent className="p-6">
                  {"notices" in data && <NoticeList notices={data.notices} compact />}
                </CardContent>
              </Card>
            </motion.div>

            {/* Notices Grid */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-0 flyn-card">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-4">Notices</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {"notices" in data &&
                      data.notices.map((notice) => (
                        <div
                          key={notice.id}
                          className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer"
                        >
                          <div className="p-2 rounded-lg bg-primary/10">
                            <span className="text-primary text-sm">📢</span>
                          </div>
                          <div>
                            <p className="font-medium text-sm">{notice.title}</p>
                            <p className="text-xs text-muted-foreground">{notice.description}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}

        {/* CRM-specific layout */}
        {moduleKey === "crm" && data && "showContactCard" in data && (
          <>
            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              {data.stats.map((stat) => (
                <StatCard
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                  icon={stat.icon}
                  gradient={stat.gradient}
                  trend={stat.trend}
                />
              ))}
            </motion.div>

            {/* Lead Profile + Info */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              <div className="lg:col-span-2 space-y-6">
                {"contacts" in data && data.contacts[0] && (
                  <ContactCard contact={data.contacts[0]} />
                )}
                {"activities" in data && (
                  <Card className="border-0 flyn-card">
                    <CardContent className="p-6">
                      <ActivityFeed activities={data.activities} subtitle="See all >" />
                    </CardContent>
                  </Card>
                )}
              </div>
              {"contacts" in data && data.contacts[0] && (
                <ContactInfoPanel contact={data.contacts[0]} />
              )}
            </motion.div>
          </>
        )}

        {/* Default layout for other modules */}
        {moduleKey !== "hr" && moduleKey !== "crm" && data && (
          <>
            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              {data.stats.map((stat) => (
                <StatCard
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                  icon={stat.icon}
                  gradient={stat.gradient}
                />
              ))}
            </motion.div>

            {/* Data Table */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card className="border-0 flyn-card overflow-hidden">
                <CardContent className="p-0">
                  {columnsWithRenderer && (
                    <DataTable
                      columns={columnsWithRenderer}
                      data={data.tableData}
                      onRowClick={(row) => console.log("Row clicked:", row)}
                    />
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default DashboardModule;
