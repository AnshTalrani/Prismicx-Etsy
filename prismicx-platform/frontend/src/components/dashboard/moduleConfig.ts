import {
  ShoppingBag, Package, Star, BarChart2, Layers, Megaphone,
  Users, Briefcase, DollarSign, TrendingUp, Clock, Target,
  FileText, Download, Send, Sparkles, RefreshCw, Tag, Eye,
  AlertTriangle, ThumbsUp, Activity, CheckCircle,
} from "lucide-react";
import type { KPI } from "./KPIStrip";
import type { ActionItem } from "./ActionBar";
import type { AIInsight } from "./AIInsightPanel";
import type { SystemEvent } from "./SystemFeed";
import type { TableColumn } from "./EnhancedDataTable";
import { TFunction } from "i18next";
import type { DashboardRole } from "./RoleVisibility";

// ============= Base Module Configuration Interface =============
export interface ModuleConfig {
  id: string;
  title: string;
  description: string;
  kpis: KPI[];
  financialKPIIds?: string[];
  primaryAction: ActionItem;
  secondaryActions?: ActionItem[];
  aiActions?: ActionItem[];
  useAddInviteToggle?: boolean;
  addInviteEntityType?: "member" | "guest" | "attendee";
  tableTitle?: string;
  columns: TableColumn<Record<string, unknown>>[];
  tableData: unknown[];
  showHealthStatus?: boolean;
  supportsTabbedProfile?: boolean;
  analytics?: {
    id: string;
    title: string;
    type: "bar" | "progress" | "donut";
    data: { label: string; value: number }[];
  }[];
  aiInsights?: AIInsight[];
  systemEvents?: SystemEvent[];
  supportsMultiCampus?: boolean;
  campuses?: Array<{ id: string; name: string; location?: string; memberCount?: number }>;
  roleVisibility?: Partial<Record<DashboardRole, {
    hiddenKPIIds?: string[];
    hideAnalytics?: boolean;
    hideAIInsights?: boolean;
  }>>;
}

// ============= ORDERS Module =============
export const getOrdersConfig = (t: TFunction): ModuleConfig => ({
  id: "orders",
  title: "Orders",
  description: "Track and manage all your Etsy orders, fulfillment, and shipping.",
  kpis: [
    { id: "total_orders", label: "Total Orders", value: "1,284", icon: ShoppingBag, trend: { value: "+18% this month", positive: true }, gradient: "from-orange-500 to-amber-500" },
    { id: "revenue", label: "Revenue (MTD)", value: "$24,680", icon: DollarSign, trend: { value: "+22%", positive: true }, gradient: "from-emerald-500 to-teal-500" },
    { id: "pending", label: "Pending Fulfillment", value: "47", icon: Clock, trend: { value: "Needs action", positive: false }, gradient: "from-amber-500 to-orange-400" },
    { id: "avg_order", label: "Avg. Order Value", value: "$38.50", icon: TrendingUp, trend: { value: "+5%", positive: true }, gradient: "from-blue-500 to-indigo-500" },
  ],
  financialKPIIds: ["revenue", "avg_order"],
  primaryAction: { id: "add-order", label: "Add Manual Order", icon: ShoppingBag },
  secondaryActions: [
    { id: "export", label: "Export CSV", icon: Download },
  ],
  aiActions: [
    { id: "ai-predict", label: "AI Demand Forecast", icon: Sparkles },
  ],
  tableTitle: "Recent Orders",
  columns: [
    { key: "orderId", label: "Order ID", sortable: true },
    { key: "customerName", label: "Customer", sortable: true },
    { key: "items", label: "Items", sortable: true },
    { key: "total", label: "Total", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "orderDate", label: "Order Date", sortable: true },
  ],
  tableData: [
    { id: "1", orderId: "#ETY-10043", customerName: "Emma Watson", items: "2", total: "$62.00", status: "pending", orderDate: "Today" },
    { id: "2", orderId: "#ETY-10042", customerName: "James Miller", items: "1", total: "$24.99", status: "shipped", orderDate: "Today" },
    { id: "3", orderId: "#ETY-10041", customerName: "Sarah Connor", items: "3", total: "$89.50", status: "active", orderDate: "Yesterday" },
    { id: "4", orderId: "#ETY-10040", customerName: "Daniel Chen", items: "1", total: "$15.00", status: "completed", orderDate: "2 days ago" },
  ],
  analytics: [
    {
      id: "revenue_trend", title: "Revenue Trend", type: "bar", data: [
        { label: "Mon", value: 1240 }, { label: "Tue", value: 1780 }, { label: "Wed", value: 2100 }, { label: "Thu", value: 1650 }, { label: "Fri", value: 2800 }, { label: "Sat", value: 3200 }, { label: "Sun", value: 2600 },
      ]
    },
    {
      id: "order_status", title: "Order Status Breakdown", type: "donut", data: [
        { label: "Completed", value: 68 }, { label: "Shipped", value: 18 }, { label: "Pending", value: 10 }, { label: "Cancelled", value: 4 },
      ]
    },
    {
      id: "top_products", title: "Top Products by Revenue", type: "progress", data: [
        { label: "Handmade Candle", value: 4200 }, { label: "Linen Tote Bag", value: 3100 }, { label: "Ceramic Mug", value: 2800 },
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: "47 orders need fulfillment", description: "You have 47 orders awaiting dispatch. Prioritise orders older than 24 hours to maintain your shipping score.", type: "warning", priority: "high", actionLabel: "View Orders" },
    { id: "2", title: "Peak demand on weekends", description: "Saturday–Sunday account for 42% of your weekly revenue. Consider scheduling new listings on Fridays.", type: "trend" },
    { id: "3", title: "High-value buyer detected", description: "Emma Watson has placed 6 orders this month — consider sending a personalised thank-you coupon.", type: "suggestion", priority: "medium" },
  ],
  systemEvents: [
    { id: "1", title: "New order #ETY-10043 received", timestamp: "2 min ago", type: "created", actor: "Emma Watson" },
    { id: "2", title: "Order #ETY-10042 shipped", timestamp: "1 hour ago", type: "completed", actor: "You" },
    { id: "3", title: "Order #ETY-10038 refund requested", timestamp: "3 hours ago", type: "updated", actor: "System" },
    { id: "4", title: "5-star review from James M.", timestamp: "Yesterday", type: "completed", actor: "James Miller" },
  ],
});

// ============= LISTINGS Module =============
export const getListingsConfig = (t: TFunction): ModuleConfig => ({
  id: "listings",
  title: "Listings",
  description: "Manage all your Etsy product listings, pricing, and SEO.",
  kpis: [
    { id: "active_listings", label: "Active Listings", value: "142", icon: Package, trend: { value: "+8 this week", positive: true }, gradient: "from-violet-500 to-purple-600" },
    { id: "views", label: "Total Views (30d)", value: "18,420", icon: Eye, trend: { value: "+14%", positive: true }, gradient: "from-blue-500 to-indigo-500" },
    { id: "conversion", label: "View-to-Sale", value: "6.8%", icon: Target, trend: { value: "+0.4%", positive: true }, gradient: "from-emerald-500 to-teal-500" },
    { id: "avg_price", label: "Avg. Listing Price", value: "$34.20", icon: Tag, gradient: "from-amber-500 to-orange-500" },
  ],
  primaryAction: { id: "create-listing", label: "Create Listing", icon: Package },
  secondaryActions: [
    { id: "export", label: "Export Listings", icon: Download },
  ],
  aiActions: [
    { id: "ai-seo", label: "AI SEO Optimiser", icon: Sparkles },
  ],
  tableTitle: "All Listings",
  columns: [
    { key: "title", label: "Title", sortable: true },
    { key: "price", label: "Price", sortable: true },
    { key: "views", label: "Views", sortable: true },
    { key: "sales", label: "Sales", sortable: true },
    { key: "stock", label: "Stock", sortable: true },
    { key: "status", label: "Status", sortable: true },
  ],
  tableData: [
    { id: "1", title: "Handmade Soy Candle — Lavender", price: "$22.99", views: "2,340", sales: "148", stock: "24", status: "active" },
    { id: "2", title: "Linen Tote Bag with Pocket", price: "$38.00", views: "1,890", sales: "97", stock: "8", status: "active" },
    { id: "3", title: "Ceramic Pour-Over Coffee Mug", price: "$28.50", views: "1,240", sales: "63", stock: "0", status: "inactive" },
    { id: "4", title: "Personalised Greeting Card Set", price: "$12.00", views: "3,100", sales: "210", stock: "50", status: "active" },
  ],
  analytics: [
    {
      id: "views_trend", title: "Views This Month", type: "bar", data: [
        { label: "W1", value: 3800 }, { label: "W2", value: 4900 }, { label: "W3", value: 4200 }, { label: "W4", value: 5520 },
      ]
    },
    {
      id: "category", title: "Sales by Category", type: "donut", data: [
        { label: "Home Décor", value: 42 }, { label: "Accessories", value: 28 }, { label: "Stationery", value: 18 }, { label: "Gifts", value: 12 },
      ]
    },
    {
      id: "conversion_rate", title: "Conversion Rate by Category", type: "progress", data: [
        { label: "Home Décor", value: 8 }, { label: "Accessories", value: 6 }, { label: "Stationery", value: 9 }, { label: "Gifts", value: 5 },
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: "3 listings have 0 stock", description: "Ceramic Mug and 2 other listings are sold out. Re-stock or pause to avoid failed orders.", type: "warning", priority: "high", actionLabel: "View Listings" },
    { id: "2", title: "Add long-tail keywords", description: "Your top 5 listings could gain 30% more views by adding seasonal keywords like 'summer gift idea'.", type: "suggestion", priority: "medium", actionLabel: "Optimise SEO" },
    { id: "3", title: "Greeting Cards are trending", description: "Your personalised cards rank in the top 5% of Etsy search results. Consider listing variations.", type: "success" },
  ],
  systemEvents: [
    { id: "1", title: "Listing #142 views surged 300%", timestamp: "1 hour ago", type: "completed", actor: "Etsy Algorithm" },
    { id: "2", title: "Ceramic Mug sold out", timestamp: "3 hours ago", type: "updated", actor: "System" },
    { id: "3", title: "New listing 'Linen Pillow Cover' published", timestamp: "Yesterday", type: "created", actor: "You" },
  ],
});

// ============= REVIEWS Module =============
export const getReviewsConfig = (t: TFunction): ModuleConfig => ({
  id: "reviews",
  title: "Reviews",
  description: "Monitor customer reviews, track your shop rating, and protect your reputation.",
  kpis: [
    { id: "avg_rating", label: "Average Rating", value: "4.92 ★", icon: Star, trend: { value: "Excellent", positive: true }, gradient: "from-yellow-500 to-amber-500" },
    { id: "total_reviews", label: "Total Reviews", value: "1,847", icon: ThumbsUp, trend: { value: "+34 this month", positive: true }, gradient: "from-emerald-500 to-teal-500" },
    { id: "response_rate", label: "Response Rate", value: "78%", icon: Activity, gradient: "from-blue-500 to-indigo-500" },
    { id: "negative", label: "Negative Reviews", value: "3", icon: AlertTriangle, trend: { value: "Needs reply", positive: false }, gradient: "from-red-500 to-rose-500" },
  ],
  primaryAction: { id: "reply-review", label: "Reply to Review", icon: Send },
  secondaryActions: [
    { id: "export", label: "Export Reviews", icon: Download },
  ],
  aiActions: [
    { id: "ai-reply", label: "AI Reply Generator", icon: Sparkles },
  ],
  tableTitle: "Recent Reviews",
  columns: [
    { key: "customerName", label: "Customer", sortable: true },
    { key: "rating", label: "Rating", sortable: true },
    { key: "comment", label: "Comment" },
    { key: "listing", label: "Listing", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "date", label: "Date", sortable: true },
  ],
  tableData: [
    { id: "1", customerName: "Emma Watson", rating: "⭐⭐⭐⭐⭐", comment: "Absolutely beautiful candle!", listing: "Handmade Soy Candle", status: "active", date: "Today" },
    { id: "2", customerName: "James Miller", rating: "⭐⭐⭐⭐⭐", comment: "Perfect gift, fast shipping.", listing: "Linen Tote Bag", status: "active", date: "Yesterday" },
    { id: "3", customerName: "Karen Lopez", rating: "⭐⭐⭐", comment: "Good, but took longer to arrive.", listing: "Ceramic Mug", status: "pending", date: "2 days ago" },
    { id: "4", customerName: "David Park", rating: "⭐", comment: "Not as described.", listing: "Greeting Cards", status: "pending", date: "3 days ago" },
  ],
  analytics: [
    {
      id: "rating_dist", title: "Rating Distribution", type: "bar", data: [
        { label: "5★", value: 1620 }, { label: "4★", value: 180 }, { label: "3★", value: 32 }, { label: "2★", value: 12 }, { label: "1★", value: 3 },
      ]
    },
    {
      id: "sentiment", title: "Review Sentiment", type: "donut", data: [
        { label: "Positive", value: 88 }, { label: "Neutral", value: 8 }, { label: "Negative", value: 4 },
      ]
    },
    {
      id: "response", title: "Response Rate by Month", type: "progress", data: [
        { label: "Jan", value: 65 }, { label: "Feb", value: 72 }, { label: "Mar", value: 78 },
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: "2 negative reviews unanswered", description: "Reviews from David Park and 1 other are 3+ days old. A quick, courteous reply can preserve your score.", type: "warning", priority: "high", actionLabel: "Reply Now" },
    { id: "2", title: "Shipping speed praised 89 times", description: "Buyers frequently mention 'fast shipping'. Highlight this in your listings to attract more customers.", type: "trend" },
    { id: "3", title: "Respond rate below target", description: "Your response rate is 78%. Aim for 90%+ to improve your shop's visibility in Etsy search.", type: "suggestion", priority: "medium" },
  ],
  systemEvents: [
    { id: "1", title: "5-star review from Emma Watson", timestamp: "1 hour ago", type: "completed", actor: "Emma Watson" },
    { id: "2", title: "1-star review from David Park", timestamp: "3 days ago", type: "updated", actor: "David Park" },
    { id: "3", title: "AI drafted a reply for Karen Lopez", timestamp: "Yesterday", type: "completed", actor: "AI" },
  ],
});

// ============= SHOP ANALYTICS Module =============
export const getAnalyticsConfig = (t: TFunction): ModuleConfig => ({
  id: "analytics",
  title: "Shop Analytics",
  description: "Deep insights into your Etsy shop's performance, traffic, and revenue.",
  kpis: [
    { id: "revenue", label: "Revenue (30d)", value: "$24,680", icon: DollarSign, trend: { value: "+22% vs last month", positive: true }, gradient: "from-emerald-500 to-teal-500" },
    { id: "visits", label: "Shop Visits", value: "32,104", icon: Eye, trend: { value: "+8%", positive: true }, gradient: "from-blue-500 to-indigo-500" },
    { id: "conversion", label: "Conversion Rate", value: "4.2%", icon: Target, trend: { value: "+0.3%", positive: true }, gradient: "from-violet-500 to-purple-600" },
    { id: "avg_order", label: "Avg. Order Value", value: "$38.50", icon: TrendingUp, trend: { value: "+5%", positive: true }, gradient: "from-amber-500 to-orange-500" },
  ],
  financialKPIIds: ["revenue", "avg_order"],
  primaryAction: { id: "export-report", label: "Export Report", icon: Download },
  aiActions: [
    { id: "ai-insight", label: "AI Growth Tips", icon: Sparkles },
  ],
  tableTitle: "Top Performing Listings",
  columns: [
    { key: "title", label: "Listing", sortable: true },
    { key: "views", label: "Views", sortable: true },
    { key: "orders", label: "Orders", sortable: true },
    { key: "revenue", label: "Revenue", sortable: true },
    { key: "conversion", label: "Conv. Rate", sortable: true },
  ],
  tableData: [
    { id: "1", title: "Handmade Soy Candle", views: "5,240", orders: "148", revenue: "$3,399", conversion: "2.83%" },
    { id: "2", title: "Linen Tote Bag", views: "4,100", orders: "97", revenue: "$3,686", conversion: "2.37%" },
    { id: "3", title: "Personalised Card Set", views: "7,800", orders: "210", revenue: "$2,520", conversion: "2.69%" },
    { id: "4", title: "Ceramic Mug", views: "3,600", orders: "63", revenue: "$1,795", conversion: "1.75%" },
  ],
  analytics: [
    {
      id: "revenue_trend", title: "Monthly Revenue", type: "bar", data: [
        { label: "Oct", value: 14200 }, { label: "Nov", value: 18900 }, { label: "Dec", value: 31000 }, { label: "Jan", value: 20300 }, { label: "Feb", value: 22100 }, { label: "Mar", value: 24680 },
      ]
    },
    {
      id: "traffic_sources", title: "Traffic Sources", type: "donut", data: [
        { label: "Etsy Search", value: 58 }, { label: "Direct", value: 18 }, { label: "Social", value: 14 }, { label: "Ads", value: 10 },
      ]
    },
    {
      id: "device", title: "Visits by Device", type: "progress", data: [
        { label: "Mobile", value: 68 }, { label: "Desktop", value: 26 }, { label: "Tablet", value: 6 },
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: "December revenue spike opportunity", description: "Last December you saw +64% revenue. Prepare seasonal listings and stock up now.", type: "suggestion", priority: "high", actionLabel: "View Calendar" },
    { id: "2", title: "Mobile traffic is 68% of visits", description: "Ensure your listing photos look great on mobile. Vertical images convert 23% better.", type: "trend" },
    { id: "3", title: "Greeting Cards conversion below average", description: "Conversion rate (2.69%) is below your 3% target. A/B test your first photo or description.", type: "warning", priority: "medium" },
  ],
  systemEvents: [
    { id: "1", title: "Revenue milestone: $24K in 30 days", timestamp: "Today", type: "completed", actor: "System" },
    { id: "2", title: "Etsy Ads generated 120 visits today", timestamp: "6 hours ago", type: "completed", actor: "Etsy Ads" },
    { id: "3", title: "Candle listing trending in search", timestamp: "Yesterday", type: "updated", actor: "Etsy Algorithm" },
  ],
});

// ============= INVENTORY Module =============
export const getInventoryConfig = (t: TFunction): ModuleConfig => ({
  id: "inventory",
  title: "Inventory",
  description: "Track stock levels across all your listings and get restocking alerts.",
  kpis: [
    { id: "total_skus", label: "Total SKUs", value: "284", icon: Package, gradient: "from-blue-500 to-indigo-500" },
    { id: "low_stock", label: "Low Stock Items", value: "18", icon: AlertTriangle, trend: { value: "Restock needed", positive: false }, gradient: "from-amber-500 to-orange-400" },
    { id: "out_of_stock", label: "Out of Stock", value: "6", icon: Layers, trend: { value: "Revenue lost", positive: false }, gradient: "from-red-500 to-rose-500" },
    { id: "inventory_value", label: "Inventory Value", value: "$12,840", icon: DollarSign, gradient: "from-emerald-500 to-teal-500" },
  ],
  financialKPIIds: ["inventory_value"],
  primaryAction: { id: "add-stock", label: "Update Stock", icon: Package },
  secondaryActions: [
    { id: "export", label: "Export Inventory", icon: Download },
  ],
  aiActions: [
    { id: "ai-restock", label: "AI Restock Planner", icon: Sparkles },
  ],
  tableTitle: "Inventory Overview",
  columns: [
    { key: "sku", label: "SKU", sortable: true },
    { key: "listing", label: "Listing", sortable: true },
    { key: "stock", label: "Stock", sortable: true },
    { key: "sold30d", label: "Sold (30d)", sortable: true },
    { key: "reorderPoint", label: "Reorder At", sortable: true },
    { key: "status", label: "Status", sortable: true },
  ],
  tableData: [
    { id: "1", sku: "CND-LAV-001", listing: "Lavender Candle", stock: "6", sold30d: "48", reorderPoint: "10", status: "pending" },
    { id: "2", sku: "BAG-LIN-001", listing: "Linen Tote Bag", stock: "8", sold30d: "32", reorderPoint: "15", status: "pending" },
    { id: "3", sku: "MUG-CER-001", listing: "Ceramic Mug", stock: "0", sold30d: "21", reorderPoint: "10", status: "inactive" },
    { id: "4", sku: "CRD-PRS-001", listing: "Personalised Cards", stock: "50", sold30d: "70", reorderPoint: "20", status: "active" },
  ],
  analytics: [
    {
      id: "stock_levels", title: "Stock Health", type: "donut", data: [
        { label: "Healthy", value: 74 }, { label: "Low Stock", value: 18 }, { label: "Out of Stock", value: 8 },
      ]
    },
    {
      id: "turnover", title: "Inventory Turnover Rate", type: "bar", data: [
        { label: "Cards", value: 1.4 }, { label: "Candles", value: 8 }, { label: "Bags", value: 4 }, { label: "Mugs", value: 7 },
      ]
    },
    {
      id: "sold", title: "Units Sold This Month", type: "progress", data: [
        { label: "Candles", value: 48 }, { label: "Cards", value: 70 }, { label: "Bags", value: 32 }, { label: "Mugs", value: 21 },
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: "Restock Lavender Candle now", description: "At current sell rate, you'll run out in ~4 days. Order at least 60 units.", type: "warning", priority: "high", actionLabel: "Restock" },
    { id: "2", title: "Ceramic Mug is out of stock", description: "You're losing ~$600/month from the Ceramic Mug being unavailable. Re-list with a made-to-order option.", type: "warning", priority: "high" },
    { id: "3", title: "Cards have 2-month runway", description: "Personalised Cards stock will last ~60 days at current sell rate. No immediate action needed.", type: "success" },
  ],
  systemEvents: [
    { id: "1", title: "Lavender Candle — low stock alert", timestamp: "2 hours ago", type: "updated", actor: "System" },
    { id: "2", title: "Ceramic Mug sold out", timestamp: "Yesterday", type: "updated", actor: "System" },
    { id: "3", title: "Stock updated: Linen Tote Bag +20 units", timestamp: "2 days ago", type: "completed", actor: "You" },
  ],
});

// ============= MARKETING Module =============
export const getMarketingConfig = (t: TFunction): ModuleConfig => ({
  id: "marketing",
  title: "Marketing & Ads",
  description: "Manage Etsy Ads, promotions, coupons, and buyer campaigns.",
  kpis: [
    { id: "ad_spend", label: "Ad Spend (MTD)", value: "$840", icon: Megaphone, gradient: "from-pink-500 to-rose-500" },
    { id: "roas", label: "ROAS", value: "4.8x", icon: TrendingUp, trend: { value: "+0.6x vs last month", positive: true }, gradient: "from-emerald-500 to-teal-500" },
    { id: "clicks", label: "Ad Clicks", value: "6,240", icon: Activity, trend: { value: "+14%", positive: true }, gradient: "from-blue-500 to-indigo-500" },
    { id: "coupons", label: "Active Coupons", value: "4", icon: Tag, gradient: "from-violet-500 to-purple-600" },
  ],
  financialKPIIds: ["ad_spend", "roas"],
  primaryAction: { id: "create-campaign", label: "Create Campaign", icon: Megaphone },
  secondaryActions: [
    { id: "add-coupon", label: "Add Coupon", icon: Tag },
    { id: "export", label: "Export Report", icon: Download },
  ],
  aiActions: [
    { id: "ai-campaign", label: "AI Campaign Planner", icon: Sparkles },
  ],
  tableTitle: "Active Campaigns",
  columns: [
    { key: "campaign", label: "Campaign", sortable: true },
    { key: "type", label: "Type", sortable: true },
    { key: "spend", label: "Spend", sortable: true },
    { key: "revenue", label: "Revenue", sortable: true },
    { key: "roas", label: "ROAS", sortable: true },
    { key: "status", label: "Status", sortable: true },
  ],
  tableData: [
    { id: "1", campaign: "Mother's Day Push", type: "Etsy Ads", spend: "$320", revenue: "$1,640", roas: "5.1x", status: "active" },
    { id: "2", campaign: "Spring Collection", type: "Etsy Ads", spend: "$280", revenue: "$1,120", roas: "4.0x", status: "active" },
    { id: "3", campaign: "WELCOME10 Coupon", type: "Coupon", spend: "$0", revenue: "$480", roas: "∞", status: "active" },
    { id: "4", campaign: "Winter Sale", type: "Promotion", spend: "$240", revenue: "$900", roas: "3.8x", status: "completed" },
  ],
  analytics: [
    {
      id: "spend_revenue", title: "Ad Spend vs Revenue", type: "bar", data: [
        { label: "W1", value: 180 }, { label: "W2", value: 220 }, { label: "W3", value: 210 }, { label: "W4", value: 230 },
      ]
    },
    {
      id: "channel", title: "Traffic by Channel", type: "donut", data: [
        { label: "Etsy Search Ads", value: 52 }, { label: "Coupons", value: 22 }, { label: "Offsite Ads", value: 16 }, { label: "Social", value: 10 },
      ]
    },
    {
      id: "roas_trend", title: "ROAS Over Time", type: "progress", data: [
        { label: "Jan", value: 4.2 }, { label: "Feb", value: 4.5 }, { label: "Mar", value: 4.8 },
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: "Increase Candle ad budget", description: "Lavender Candle has 5.8x ROAS — the highest in your portfolio. Increase daily budget by $10 to scale revenue.", type: "suggestion", priority: "high", actionLabel: "Adjust Budget" },
    { id: "2", title: "Mother's Day is in 3 weeks", description: "Create a dedicated campaign now to capture early buyers. Last year it was your top-grossing week.", type: "trend" },
    { id: "3", title: "WELCOME10 drives 22% of new buyers", description: "Your coupon code is highly effective. Consider adding it to your packaging inserts too.", type: "success" },
  ],
  systemEvents: [
    { id: "1", title: "Mother's Day campaign launched", timestamp: "Today", type: "created", actor: "You" },
    { id: "2", title: "ROAS improved to 4.8x", timestamp: "Yesterday", type: "completed", actor: "System" },
    { id: "3", title: "AI generated 3 ad copy variants", timestamp: "2 days ago", type: "completed", actor: "AI" },
  ],
});

// ============= BUYER CRM Module =============
export const getBuyerCrmConfig = (t: TFunction): ModuleConfig => ({
  id: "crm",
  title: "Buyer CRM",
  description: "Track repeat buyers, build relationships, and run personalised campaigns.",
  kpis: [
    { id: "total_buyers", label: "Total Buyers", value: "1,284", icon: Users, trend: { value: "+12% this month", positive: true }, gradient: "from-cyan-500 to-teal-500" },
    { id: "repeat_buyers", label: "Repeat Buyers", value: "38%", icon: Activity, trend: { value: "+3%", positive: true }, gradient: "from-emerald-500 to-teal-500" },
    { id: "lifetime_value", label: "Avg. Lifetime Value", value: "$94.20", icon: DollarSign, gradient: "from-amber-500 to-orange-500" },
    { id: "new_buyers", label: "New Buyers (30d)", value: "156", icon: TrendingUp, trend: { value: "+22%", positive: true }, gradient: "from-blue-500 to-indigo-500" },
  ],
  financialKPIIds: ["lifetime_value"],
  primaryAction: { id: "add-contact", label: "Add Buyer", icon: Users },
  secondaryActions: [
    { id: "import", label: "Import Buyers", icon: Download },
  ],
  aiActions: [
    { id: "ai-segment", label: "AI Segmentation", icon: Sparkles },
  ],
  tableTitle: "Buyers",
  columns: [
    { key: "name", label: "Name", sortable: true },
    { key: "email", label: "Email" },
    { key: "totalOrders", label: "Orders", sortable: true },
    { key: "totalSpent", label: "Total Spent", sortable: true },
    { key: "lastOrderDate", label: "Last Order", sortable: true },
    { key: "status", label: "Status", sortable: true },
  ],
  tableData: [
    { id: "1", name: "Emma Watson", email: "emma@example.com", totalOrders: "6", totalSpent: "$234.50", lastOrderDate: "Today", status: "active" },
    { id: "2", name: "James Miller", email: "james@example.com", totalOrders: "4", totalSpent: "$142.00", lastOrderDate: "1 week ago", status: "active" },
    { id: "3", name: "Sarah Connor", email: "sarah@example.com", totalOrders: "1", totalSpent: "$24.99", lastOrderDate: "3 months ago", status: "inactive" },
    { id: "4", name: "David Park", email: "david@example.com", totalOrders: "2", totalSpent: "$67.00", lastOrderDate: "2 weeks ago", status: "active" },
  ],
  analytics: [
    {
      id: "buyer_cohort", title: "Repeat vs New Buyers", type: "donut", data: [
        { label: "Repeat Buyers", value: 38 }, { label: "New Buyers", value: 62 },
      ]
    },
    {
      id: "clv", title: "Avg. CLV by Segment", type: "bar", data: [
        { label: "VIP", value: 280 }, { label: "Regular", value: 94 }, { label: "One-time", value: 28 },
      ]
    },
    {
      id: "retention", title: "30-Day Retention Rate", type: "progress", data: [
        { label: "Jan", value: 34 }, { label: "Feb", value: 36 }, { label: "Mar", value: 38 },
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: "Emma Watson is your top buyer", description: "Emma has spent $234 across 6 orders. Send a VIP coupon to encourage a 7th purchase.", type: "suggestion", priority: "high", actionLabel: "Send Coupon" },
    { id: "2", title: "38 buyers inactive for 90+ days", description: "Win them back with a personalised 'We miss you' campaign with a 15% discount.", type: "warning", priority: "medium", actionLabel: "Start Campaign" },
    { id: "3", title: "Repeat buyer rate trending up", description: "Your repeat buyer rate has grown from 30% to 38% in 90 days — keep rewarding loyalty.", type: "trend" },
  ],
  systemEvents: [
    { id: "1", title: "Emma Watson placed 6th order", timestamp: "2 hours ago", type: "created", actor: "Emma Watson" },
    { id: "2", title: "38 win-back emails sent", timestamp: "Yesterday", type: "email", actor: "AI Campaign" },
    { id: "3", title: "New segment 'VIP Buyers' created", timestamp: "2 days ago", type: "completed", actor: "You" },
  ],
});

// ============= FREELANCERS Module =============
export const getFreelancersConfig = (t: TFunction): ModuleConfig => ({
  id: "freelancers",
  title: "Freelancers",
  description: "Manage photographers, designers, and production partners for your Etsy shop.",
  kpis: [
    { id: "projects", label: "Active Projects", value: "8", icon: Briefcase, gradient: "from-teal-500 to-cyan-600" },
    { id: "contractors", label: "Contractors", value: "12", icon: Users, gradient: "from-blue-500 to-indigo-500" },
    { id: "spend", label: "Monthly Spend", value: "$3,200", icon: DollarSign, gradient: "from-amber-500 to-orange-500" },
    { id: "pending_invoices", label: "Pending Invoices", value: "3", icon: FileText, gradient: "from-rose-500 to-red-500" },
  ],
  financialKPIIds: ["spend"],
  primaryAction: { id: "new-project", label: "New Project", icon: Briefcase },
  secondaryActions: [
    { id: "invoice", label: "Create Invoice", icon: FileText },
    { id: "export", label: "Export", icon: Download },
  ],
  aiActions: [
    { id: "ai-estimate", label: "AI Cost Estimate", icon: Sparkles },
  ],
  tableTitle: "Active Projects",
  columns: [
    { key: "name", label: "Project", sortable: true },
    { key: "contractor", label: "Contractor", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "budget", label: "Budget", sortable: true },
    { key: "deadline", label: "Deadline", sortable: true },
  ],
  tableData: [
    { id: "1", name: "Product Photography — Spring", contractor: "Lisa Chen", status: "in_progress", budget: "$800", deadline: "Apr 10" },
    { id: "2", name: "Banner & Logo Refresh", contractor: "Marco Design Co.", status: "pending", budget: "$450", deadline: "Apr 15" },
    { id: "3", name: "Candle Production Batch 6", contractor: "Sarah Supplies", status: "completed", budget: "$1,200", deadline: "Mar 28" },
    { id: "4", name: "SEO Copywriting", contractor: "Dave Writes", status: "in_progress", budget: "$350", deadline: "Apr 5" },
  ],
  analytics: [
    {
      id: "spend_trend", title: "Monthly Contractor Spend", type: "bar", data: [
        { label: "Jan", value: 2800 }, { label: "Feb", value: 3100 }, { label: "Mar", value: 3200 },
      ]
    },
    {
      id: "project_type", title: "Projects by Category", type: "donut", data: [
        { label: "Photography", value: 35 }, { label: "Production", value: 40 }, { label: "Design", value: 15 }, { label: "Copy", value: 10 },
      ]
    },
  ],
  aiInsights: [
    { id: "1", title: "Lisa Chen invoice due in 3 days", description: "Outstanding invoice of $800 for Spring Photography project is due April 10.", type: "warning", priority: "high", actionLabel: "View Invoice" },
    { id: "2", title: "Production costs are 13% of revenue", description: "Your contractor spend is within the healthy 10–15% range of monthly revenue.", type: "success" },
  ],
  systemEvents: [
    { id: "1", title: "Spring Photography project started", timestamp: "Yesterday", type: "created", actor: "Lisa Chen" },
    { id: "2", title: "Candle Production Batch 6 completed", timestamp: "2 days ago", type: "completed", actor: "Sarah Supplies" },
    { id: "3", title: "Invoice #INV-042 sent", timestamp: "3 days ago", type: "email", actor: "You" },
  ],
});

// ============= Module Registry =============
export const moduleRegistry: Record<string, (t: TFunction) => ModuleConfig> = {
  orders: getOrdersConfig,
  listings: getListingsConfig,
  reviews: getReviewsConfig,
  analytics: getAnalyticsConfig,
  inventory: getInventoryConfig,
  marketing: getMarketingConfig,
  crm: getBuyerCrmConfig,
  freelancers: getFreelancersConfig,
};

export const getModuleConfig = (moduleId: string, t: TFunction): ModuleConfig => {
  const configGetter = moduleRegistry[moduleId] || getOrdersConfig;
  return configGetter(t);
};
