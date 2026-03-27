import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  TrendingUp,
  TrendingDown,
  Package,
  ShoppingCart,
  DollarSign,
  BarChart3,
  AlertTriangle,
  Truck,
  Eye,
  Clock,
  Star,
  ArrowUpRight,
  X,
  ChevronRight,
  Activity,
  Users,
  MessageSquare,
  RefreshCw,
  Bot,
  GitBranch,
  Inbox,
  Settings,
  Sparkles,
  Zap,
  Target,
  PieChart,
  FileText,
  HelpCircle,
  Layers,
  Send,
  Heart,
} from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* ═══════════════════════════════════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════════════════════════════════ */

interface Alert {
  id: string;
  type: "urgent" | "warning" | "info";
  message: string;
  highlight: string;
  action: string;
}

interface MetricCard {
  label: string;
  value: string;
  rawValue: number;
  prefix?: string;
  suffix?: string;
  trend: number;
  icon: React.ComponentType<{ className?: string }>;
  sparkline: number[];
  description: string;
}

interface PlatformRevenue {
  name: string;
  revenue: number;
  percentage: number;
  color: string;
  orders: number;
}

interface Product {
  id: string;
  name: string;
  sales: number;
  revenue: number;
  stock: number;
  trend: number;
  image: string;
}

interface Order {
  id: string;
  customer: string;
  platform: string;
  items: number;
  total: number;
  status: "shipped" | "processing" | "pending" | "delivered";
  date: string;
}

interface ActivityItem {
  id: string;
  type: "sale" | "review" | "message" | "restock";
  title: string;
  description: string;
  time: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

interface QuickAccessItem {
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  color: string;
  bgColor: string;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Mock Data
   ═══════════════════════════════════════════════════════════════════════════ */

const alerts: Alert[] = [
  { id: "1", type: "urgent", highlight: "3 orders", message: "need to ship by tomorrow", action: "View" },
  { id: "2", type: "warning", highlight: "5 products", message: "are running low on stock", action: "Manage" },
  { id: "3", type: "info", highlight: "New feature:", message: "Bulk listing editor is now available", action: "Try it" },
];

const metrics: MetricCard[] = [
  {
    label: "Total Revenue",
    value: "$12,847",
    rawValue: 12847,
    prefix: "$",
    trend: 18.2,
    icon: DollarSign,
    sparkline: [30, 45, 35, 50, 40, 60, 55, 70, 65, 80, 75, 90],
    description: "Your total earnings this period",
  },
  {
    label: "Orders",
    value: "384",
    rawValue: 384,
    trend: 12.5,
    icon: ShoppingCart,
    sparkline: [20, 30, 25, 40, 35, 45, 50, 55, 48, 60, 58, 65],
    description: "Total orders received",
  },
  {
    label: "Conversion Rate",
    value: "4.2%",
    rawValue: 4.2,
    suffix: "%",
    trend: -2.1,
    icon: Target,
    sparkline: [50, 45, 48, 42, 44, 40, 43, 38, 42, 40, 38, 42],
    description: "Visitors who made a purchase",
  },
  {
    label: "Active Listings",
    value: "1,247",
    rawValue: 1247,
    trend: 8.3,
    icon: Package,
    sparkline: [40, 42, 45, 48, 50, 52, 55, 58, 60, 62, 63, 65],
    description: "Products currently live",
  },
];

const platforms: PlatformRevenue[] = [
  { name: "Etsy", revenue: 7284, percentage: 56.7, color: "#F1641E", orders: 218 },
  { name: "Amazon", revenue: 3421, percentage: 26.6, color: "#FF9900", orders: 106 },
  { name: "Shopify", revenue: 1542, percentage: 12.0, color: "#96BF48", orders: 42 },
  { name: "eBay", revenue: 600, percentage: 4.7, color: "#E53238", orders: 18 },
];

const topProducts: Product[] = [
  { id: "1", name: "Handmade Ceramic Mug Set", sales: 142, revenue: 4260, stock: 23, trend: 24, image: "🏺" },
  { id: "2", name: "Custom Engraved Cutting Board", sales: 98, revenue: 3920, stock: 8, trend: 15, image: "🪵" },
  { id: "3", name: "Vintage Style Wall Print", sales: 87, revenue: 1740, stock: 156, trend: -5, image: "🖼️" },
  { id: "4", name: "Personalized Jewelry Box", sales: 76, revenue: 3040, stock: 3, trend: 32, image: "💎" },
  { id: "5", name: "Hand-poured Soy Candle Set", sales: 65, revenue: 1625, stock: 45, trend: 8, image: "🕯️" },
];

const recentOrders: Order[] = [
  { id: "#ORD-7291", customer: "Emily Watson", platform: "Etsy", items: 3, total: 127.50, status: "processing", date: "2 min ago" },
  { id: "#ORD-7290", customer: "James Chen", platform: "Amazon", items: 1, total: 42.99, status: "shipped", date: "1 hr ago" },
  { id: "#ORD-7289", customer: "Sarah Miller", platform: "Etsy", items: 2, total: 89.00, status: "pending", date: "3 hrs ago" },
  { id: "#ORD-7288", customer: "Alex Rivera", platform: "Shopify", items: 4, total: 215.00, status: "delivered", date: "5 hrs ago" },
  { id: "#ORD-7287", customer: "Maya Patel", platform: "Etsy", items: 1, total: 34.99, status: "shipped", date: "8 hrs ago" },
];

const activityFeed: ActivityItem[] = [
  { id: "1", type: "sale", title: "New sale on Etsy", description: "Ceramic Mug Set × 2 — $60.00", time: "2m ago", icon: ShoppingCart, color: "text-emerald-500 bg-emerald-500/10" },
  { id: "2", type: "review", title: "5-star review received", description: "\"Absolutely love this cutting board!\" — Emily W.", time: "15m ago", icon: Star, color: "text-amber-500 bg-amber-500/10" },
  { id: "3", type: "message", title: "Customer message", description: "Question about custom engraving options", time: "32m ago", icon: MessageSquare, color: "text-blue-500 bg-blue-500/10" },
  { id: "4", type: "restock", title: "Low stock alert", description: "Jewelry Box — only 3 remaining", time: "1h ago", icon: AlertTriangle, color: "text-red-500 bg-red-500/10" },
  { id: "5", type: "sale", title: "New sale on Amazon", description: "Wall Print × 1 — $20.00", time: "2h ago", icon: ShoppingCart, color: "text-emerald-500 bg-emerald-500/10" },
];

const quickAccessItems: QuickAccessItem[] = [
  {
    label: "Inbox",
    description: "Messages & chats",
    icon: Inbox,
    path: "/inbox",
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-500/10 hover:bg-blue-100 dark:hover:bg-blue-500/20",
  },
  {
    label: "AI Agents",
    description: "Smart assistants",
    icon: Bot,
    path: "/ai-agents",
    color: "text-violet-600 dark:text-violet-400",
    bgColor: "bg-violet-50 dark:bg-violet-500/10 hover:bg-violet-100 dark:hover:bg-violet-500/20",
  },
  {
    label: "Automations",
    description: "Workflow builder",
    icon: GitBranch,
    path: "/automations",
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20",
  },
  {
    label: "CRM",
    description: "Customer manager",
    icon: Users,
    path: "/dashboard/crm",
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-50 dark:bg-orange-500/10 hover:bg-orange-100 dark:hover:bg-orange-500/20",
  },
  {
    label: "Analytics",
    description: "Sales insights",
    icon: PieChart,
    path: "/dashboard/events",
    color: "text-pink-600 dark:text-pink-400",
    bgColor: "bg-pink-50 dark:bg-pink-500/10 hover:bg-pink-100 dark:hover:bg-pink-500/20",
  },
  {
    label: "Settings",
    description: "Preferences",
    icon: Settings,
    path: "/settings",
    color: "text-gray-600 dark:text-gray-400",
    bgColor: "bg-gray-50 dark:bg-gray-500/10 hover:bg-gray-100 dark:hover:bg-gray-500/20",
  },
];

/* ═══════════════════════════════════════════════════════════════════════════
   Animated Number Component
   ═══════════════════════════════════════════════════════════════════════════ */

function AnimatedNumber({ value, prefix = "", suffix = "", duration = 1200 }: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<number>();

  useEffect(() => {
    const start = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setDisplay(value * eased);
      if (progress < 1) ref.current = requestAnimationFrame(animate);
    };
    ref.current = requestAnimationFrame(animate);
    return () => { if (ref.current) cancelAnimationFrame(ref.current); };
  }, [value, duration]);

  const formatted = value >= 1000
    ? Math.floor(display).toLocaleString()
    : display % 1 !== 0
      ? display.toFixed(1)
      : Math.floor(display).toString();

  return <span>{prefix}{formatted}{suffix}</span>;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Mini Sparkline SVG
   ═══════════════════════════════════════════════════════════════════════════ */

function Sparkline({ data, color = "hsl(var(--primary))", className }: {
  data: number[];
  color?: string;
  className?: string;
}) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 120;
  const h = 32;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg width={w} height={h} className={className} viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <linearGradient id={`sparkGrad-${color.replace(/[^a-zA-Z0-9]/g, "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${h} ${points} ${w},${h}`}
        fill={`url(#sparkGrad-${color.replace(/[^a-zA-Z0-9]/g, "")})`}
      />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Animated Bar Component
   ═══════════════════════════════════════════════════════════════════════════ */

function AnimatedBar({ percentage, color, delay = 0 }: {
  percentage: number;
  color: string;
  delay?: number;
}) {
  return (
    <motion.div
      className="h-full rounded-full"
      style={{ backgroundColor: color }}
      initial={{ width: 0 }}
      animate={{ width: `${percentage}%` }}
      transition={{ duration: 1.2, delay, ease: [0.4, 0, 0.2, 1] }}
    />
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Status Badge
   ═══════════════════════════════════════════════════════════════════════════ */

const statusStyles: Record<string, string> = {
  shipped: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  processing: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  pending: "bg-muted text-muted-foreground",
  delivered: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
};

/* ═══════════════════════════════════════════════════════════════════════════
   Greeting Helper
   ═══════════════════════════════════════════════════════════════════════════ */

function getGreeting(): { text: string; emoji: string } {
  const hour = new Date().getHours();
  if (hour < 12) return { text: "Good Morning", emoji: "☀️" };
  if (hour < 17) return { text: "Good Afternoon", emoji: "🌤️" };
  return { text: "Good Evening", emoji: "🌙" };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Dashboard Component
   ═══════════════════════════════════════════════════════════════════════════ */

const Dashboard = () => {
  const navigate = useNavigate();
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());
  const [activePeriod, setActivePeriod] = useState("7 Days");
  const greeting = getGreeting();

  const dismissAlert = useCallback((id: string) => {
    setDismissedAlerts(prev => new Set(prev).add(id));
  }, []);

  const visibleAlerts = alerts.filter(a => !dismissedAlerts.has(a.id));

  return (
    <AppLayout>
      <div className="max-w-[1400px] mx-auto space-y-6">

        {/* ── Welcome Banner ──────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/8 via-primary/4 to-transparent border border-primary/10 p-6 md:p-8"
        >
          {/* Decorative background shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/30 rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl" />
          
          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl">{greeting.emoji}</span>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                  {greeting.text}!
                </h1>
              </div>
              <p className="text-muted-foreground mt-1 text-sm md:text-base">
                Here's what's happening with your shop today. Let's make it a great day! 🎉
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-background/80 backdrop-blur-sm p-1 rounded-xl border border-border/50 shadow-sm">
              {["Today", "7 Days", "30 Days"].map(period => (
                <button
                  key={period}
                  onClick={() => setActivePeriod(period)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    activePeriod === period
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── Alerts Banner ──────────────────────────────────────────── */}
        <AnimatePresence>
          {visibleAlerts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2"
            >
              {visibleAlerts.map(alert => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 rounded-xl border transition-all",
                    alert.type === "urgent" && "bg-red-500/5 border-red-500/20 dark:bg-red-500/10",
                    alert.type === "warning" && "bg-amber-500/5 border-amber-500/20 dark:bg-amber-500/10",
                    alert.type === "info" && "bg-primary/5 border-primary/20",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "p-1.5 rounded-full",
                      alert.type === "urgent" && "bg-red-500/10 text-red-500",
                      alert.type === "warning" && "bg-amber-500/10 text-amber-500",
                      alert.type === "info" && "bg-primary/10 text-primary",
                    )}>
                      {alert.type === "urgent" ? <Truck className="h-4 w-4" /> :
                       alert.type === "warning" ? <AlertTriangle className="h-4 w-4" /> :
                       <Sparkles className="h-4 w-4" />}
                    </div>
                    <p className="text-sm">
                      <strong className="font-semibold">{alert.highlight}</strong>{" "}
                      <span className="text-muted-foreground">{alert.message}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="text-sm font-medium text-primary hover:underline">{alert.action}</button>
                    <button
                      onClick={() => dismissAlert(alert.id)}
                      className="p-1 rounded-full hover:bg-muted transition-colors"
                    >
                      <X className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Quick Access Shortcuts ────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Quick Access</h2>
            </div>
            <span className="text-xs text-muted-foreground">Jump to any feature</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickAccessItems.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.label}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 + i * 0.04 }}
                  onClick={() => navigate(item.path)}
                  className={cn(
                    "group relative flex flex-col items-center gap-2.5 p-4 rounded-xl border border-transparent transition-all duration-300",
                    "hover:border-border/50 hover:shadow-md hover:-translate-y-0.5",
                    item.bgColor
                  )}
                >
                  <div className={cn(
                    "p-2.5 rounded-xl transition-transform duration-300 group-hover:scale-110",
                    item.color
                  )}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-foreground">{item.label}</p>
                    <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">{item.description}</p>
                  </div>
                  <ArrowUpRight className="absolute top-2.5 right-2.5 h-3 w-3 text-muted-foreground/0 group-hover:text-muted-foreground/60 transition-all duration-300" />
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* ── Metrics Row ────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((metric, i) => {
            const Icon = metric.icon;
            const isPositive = metric.trend >= 0;
            return (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.05 }}
              >
                <Card className="group hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 border-border/50 overflow-hidden">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-sm text-muted-foreground font-medium">{metric.label}</p>
                        <p className="text-3xl font-bold mt-1 tracking-tight">
                          <AnimatedNumber
                            value={metric.rawValue}
                            prefix={metric.prefix}
                            suffix={metric.suffix}
                          />
                        </p>
                        <p className="text-xs text-muted-foreground/70 mt-0.5">{metric.description}</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-primary/10 group-hover:bg-primary/15 transition-colors">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className={cn(
                        "flex items-center gap-1 text-sm font-medium px-2 py-0.5 rounded-full",
                        isPositive
                          ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                          : "text-red-500 bg-red-500/10"
                      )}>
                        {isPositive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                        <span>{isPositive ? "+" : ""}{metric.trend}%</span>
                      </div>
                      <Sparkline
                        data={metric.sparkline}
                        color={isPositive ? "rgb(16, 185, 129)" : "rgb(239, 68, 68)"}
                        className="opacity-60 group-hover:opacity-100 transition-opacity"
                      />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* ── Row 2: Platform Revenue + Activity ──────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Platform Revenue Breakdown */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="border-border/50">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-primary/10">
                      <PieChart className="h-4 w-4 text-primary" />
                    </div>
                    <CardTitle className="text-lg font-semibold">Revenue by Platform</CardTitle>
                  </div>
                  <span className="text-xs text-muted-foreground bg-muted/50 px-2.5 py-1 rounded-full">Last {activePeriod.toLowerCase()}</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                {platforms.map((platform, i) => (
                  <div key={platform.name} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: platform.color }} />
                        <span className="font-medium">{platform.name}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-muted-foreground">{platform.orders} orders</span>
                        <span className="font-semibold w-20 text-right">${platform.revenue.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="h-2.5 bg-muted/50 rounded-full overflow-hidden">
                      <AnimatedBar percentage={platform.percentage} color={platform.color} delay={0.3 + i * 0.1} />
                    </div>
                  </div>
                ))}
                <div className="pt-3 border-t border-border/50 flex items-center justify-between">
                  <span className="text-sm font-medium">Total</span>
                  <span className="text-lg font-bold">${platforms.reduce((s, p) => s + p.revenue, 0).toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <Card className="border-border/50 h-full">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-emerald-500/10">
                      <Activity className="h-4 w-4 text-emerald-500" />
                    </div>
                    <CardTitle className="text-lg font-semibold">Live Activity</CardTitle>
                  </div>
                  <button className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                    <RefreshCw className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                {activityFeed.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + i * 0.05 }}
                      className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer group"
                    >
                      <div className={cn("p-2 rounded-lg flex-shrink-0", item.color)}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-tight">{item.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">{item.description}</p>
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0 mt-0.5">{item.time}</span>
                    </motion.div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* ── Row 3: Top Products + Recent Orders ────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Top Products */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="border-border/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-amber-500/10">
                      <Star className="h-4 w-4 text-amber-500" />
                    </div>
                    <CardTitle className="text-lg font-semibold">Top Sellers</CardTitle>
                  </div>
                  <button className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
                    View All <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {topProducts.map((product, i) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.45 + i * 0.05 }}
                      className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/30 transition-colors cursor-pointer group"
                    >
                      <div className="text-2xl w-10 h-10 flex items-center justify-center bg-muted/50 rounded-xl flex-shrink-0 group-hover:scale-110 transition-transform">
                        {product.image}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                          {product.name}
                        </p>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-xs text-muted-foreground">{product.sales} sold</span>
                          <span className="text-xs font-medium">${product.revenue.toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className={cn(
                          "text-xs px-2 py-0.5 rounded-full font-medium",
                          product.stock <= 5 ? "bg-red-500/10 text-red-500" :
                          product.stock <= 25 ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" :
                          "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        )}>
                          {product.stock} left
                        </div>
                        <div className={cn(
                          "flex items-center gap-0.5 text-xs font-medium",
                          product.trend >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"
                        )}>
                          {product.trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {product.trend >= 0 ? "+" : ""}{product.trend}%
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Orders */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <Card className="border-border/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-blue-500/10">
                      <ShoppingCart className="h-4 w-4 text-blue-500" />
                    </div>
                    <CardTitle className="text-lg font-semibold">Recent Orders</CardTitle>
                  </div>
                  <button className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
                    All Orders <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {recentOrders.map((order, i) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5 + i * 0.05 }}
                      className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/30 transition-colors cursor-pointer"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{order.id}</span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-sm text-muted-foreground">{order.customer}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-muted-foreground">{order.platform}</span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">{order.items} items</span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">{order.date}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-sm font-semibold">${order.total.toFixed(2)}</span>
                        <span className={cn(
                          "text-xs px-2.5 py-1 rounded-full font-medium capitalize",
                          statusStyles[order.status]
                        )}>
                          {order.status}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* ── Quick Stats Footer ─────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { label: "Avg. Order Value", value: "$33.45", icon: DollarSign, change: "+4.2%", color: "text-emerald-500", bgColor: "bg-emerald-500/10" },
            { label: "Shop Views", value: "8,421", icon: Eye, change: "+22.1%", color: "text-blue-500", bgColor: "bg-blue-500/10" },
            { label: "Repeat Customers", value: "23%", icon: Heart, change: "+3.8%", color: "text-pink-500", bgColor: "bg-pink-500/10" },
            { label: "Avg. Ship Time", value: "1.2 days", icon: Clock, change: "-0.3 days", color: "text-amber-500", bgColor: "bg-amber-500/10" },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="border-border/50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={cn("p-1.5 rounded-lg", stat.bgColor)}>
                      <Icon className={cn("h-3.5 w-3.5", stat.color)} />
                    </div>
                    <span className="text-xs text-muted-foreground font-medium">{stat.label}</span>
                  </div>
                  <div className="flex items-end justify-between">
                    <span className="text-xl font-bold">{stat.value}</span>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-500/10 px-1.5 py-0.5 rounded-full">{stat.change}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </motion.div>

        {/* ── Seller Tips / Help Section ─────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="border-border/50 bg-gradient-to-br from-primary/3 to-transparent">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-primary/10 flex-shrink-0">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-1">💡 Quick Tip</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Listings with 10+ photos and a video get <strong className="text-foreground">40% more views</strong> on Etsy. 
                    Try adding lifestyle photos to your top-selling products to boost conversions!
                  </p>
                </div>
                <button className="text-sm text-primary font-medium hover:underline whitespace-nowrap flex-shrink-0">
                  Learn More
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

      </div>
    </AppLayout>
  );
};

export default Dashboard;
