/**
 * Plugin Registry Page — Etsy Seller Platform
 * Marketplace-style page showing available plugins for Etsy sellers.
 */

import { useNavigate } from 'react-router-dom';
import {
  ShoppingBag, Package, Star, BarChart2, Layers, Megaphone,
  Users, Briefcase, ChevronRight, Plug, Sparkles, CheckCircle2,
  Clock, Lock, MessageCircle, Phone, RefreshCw,
} from 'lucide-react';
import AppLayout from '@/components/AppLayout';
import { usePlan } from '@/contexts/PlanContext';
import type { FeatureKey } from '@/contexts/PlanContext';
import { Button } from '@/components/ui/button';

type PluginStatus = 'active' | 'coming_soon' | 'beta' | 'paid_addon';

interface PluginConfig {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  gradient: string;
  status: PluginStatus;
  features: string[];
  route?: string;
  featureKey?: FeatureKey;
  upgradeMinPlan?: string;
}

const plugins: PluginConfig[] = [
  {
    id: 'orders',
    name: 'Orders',
    description: 'Track and manage all your Etsy orders — fulfillment status, payments, shipping, and customer details in one place.',
    icon: <ShoppingBag className="w-7 h-7" />,
    color: '#f97316',
    gradient: 'from-orange-500 to-amber-500',
    status: 'active',
    features: ['Order Tracking', 'Fulfillment Status', 'Payment Status', 'Shipping Labels', 'Bulk Actions'],
    route: '/dashboard/orders',
  },
  {
    id: 'listings',
    name: 'Listings',
    description: 'Manage your product listings — titles, descriptions, pricing, tags, and photos all optimized for Etsy SEO.',
    icon: <Package className="w-7 h-7" />,
    color: '#8b5cf6',
    gradient: 'from-violet-500 to-purple-600',
    status: 'active',
    features: ['Listing Management', 'SEO Optimization', 'Bulk Editing', 'Photo Management', 'Tag Suggestions'],
    route: '/dashboard/listings',
  },
  {
    id: 'reviews',
    name: 'Reviews',
    description: 'Monitor and respond to customer reviews. Track your star rating, sentiment trends, and protect your shop reputation.',
    icon: <Star className="w-7 h-7" />,
    color: '#eab308',
    gradient: 'from-yellow-500 to-amber-500',
    status: 'active',
    features: ['Review Monitoring', 'Sentiment Analysis', 'Response Templates', 'Rating Trends', 'AI Reply Suggestions'],
    route: '/dashboard/reviews',
  },
  {
    id: 'analytics',
    name: 'Shop Analytics',
    description: 'Deep dive into your shop performance — revenue trends, traffic sources, conversion rates, and top products.',
    icon: <BarChart2 className="w-7 h-7" />,
    color: '#10b981',
    gradient: 'from-emerald-500 to-teal-600',
    status: 'active',
    features: ['Revenue Charts', 'Traffic Sources', 'Conversion Funnel', 'Top Products', 'Period Comparisons'],
    route: '/dashboard/analytics',
  },
  {
    id: 'inventory',
    name: 'Inventory',
    description: 'Stay on top of your stock levels with alerts for low inventory, restocking recommendations, and SKU tracking.',
    icon: <Layers className="w-7 h-7" />,
    color: '#3b82f6',
    gradient: 'from-blue-500 to-indigo-600',
    status: 'active',
    features: ['Stock Tracking', 'Low-Stock Alerts', 'Restock Suggestions', 'SKU Management', 'Warehouse View'],
    route: '/dashboard/inventory',
  },
  {
    id: 'marketing',
    name: 'Marketing & Ads',
    description: 'Manage Etsy Ads campaigns, track ROAS, run promotions, and automate follow-up sequences for repeat buyers.',
    icon: <Megaphone className="w-7 h-7" />,
    color: '#ec4899',
    gradient: 'from-pink-500 to-rose-600',
    status: 'active',
    features: ['Etsy Ads Tracker', 'ROAS Dashboard', 'Promotions', 'Coupon Management', 'Campaign Analytics'],
    route: '/dashboard/marketing',
  },
  {
    id: 'buyers',
    name: 'Buyer CRM',
    description: 'Build relationships with repeat buyers — track purchase history, segment audiences, and run personalised campaigns.',
    icon: <Users className="w-7 h-7" />,
    color: '#06b6d4',
    gradient: 'from-cyan-500 to-teal-600',
    status: 'active',
    features: ['Buyer Profiles', 'Purchase History', 'Audience Segments', 'Email Campaigns', 'Loyalty Tracking'],
    route: '/dashboard/crm',
    featureKey: 'crm.contacts',
  },
  {
    id: 'whatsapp-crm',
    name: 'WhatsApp CRM',
    description: 'Connect with buyers directly on WhatsApp — send order updates, handle custom requests, and run promotions.',
    icon: <MessageCircle className="w-7 h-7" />,
    color: '#25d366',
    gradient: 'from-green-500 to-emerald-600',
    status: 'paid_addon',
    features: ['WhatsApp Conversations', 'Order Notifications', 'Bulk Messaging', 'Auto-replies', 'Conversation History'],
    route: '/plugins/whatsapp-crm',
    featureKey: 'channels.whatsapp',
    upgradeMinPlan: 'Growth',
  },
  {
    id: 'telephony',
    name: 'Telephony',
    description: 'AI-powered calling suite — handle custom order calls, buyer queries, and automate follow-ups.',
    icon: <Phone className="w-7 h-7" />,
    color: '#6366f1',
    gradient: 'from-indigo-500 to-violet-600',
    status: 'paid_addon',
    features: ['Power Dialer', 'Call Recordings', 'Live Monitoring', 'AI Call Autopilot', 'Buyer Call History'],
    route: '/dialer',
    featureKey: 'telephony.calls.live',
    upgradeMinPlan: 'Growth',
  },
  {
    id: 'freelancers',
    name: 'Freelancers',
    description: 'Manage outsourced work for your Etsy shop — photographers, designers, and production partners.',
    icon: <Briefcase className="w-7 h-7" />,
    color: '#14b8a6',
    gradient: 'from-teal-500 to-cyan-600',
    status: 'active',
    features: ['Project Management', 'Time Tracking', 'Invoicing', 'Client Portal', 'Contract Templates'],
    route: '/dashboard/freelancers',
  },
  {
    id: 'auto-restock',
    name: 'Auto Restock',
    description: 'Automatically re-list sold-out items, update quantities across variations, and sync with your suppliers.',
    icon: <RefreshCw className="w-7 h-7" />,
    color: '#f59e0b',
    gradient: 'from-amber-500 to-orange-600',
    status: 'coming_soon',
    features: ['Auto Re-listing', 'Variation Sync', 'Supplier Integration', 'Threshold Alerts'],
    route: '/plugins/auto-restock',
  },
];

const statusBadge = (status: PluginStatus) => {
  switch (status) {
    case 'active':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-3 h-3" /> Active
        </span>
      );
    case 'beta':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-400 border border-amber-500/20">
          <Sparkles className="w-3 h-3" /> Beta
        </span>
      );
    case 'paid_addon':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/15 text-blue-400 border border-blue-500/20">
          <Sparkles className="w-3 h-3" /> Add-on
        </span>
      );
    case 'coming_soon':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-500/15 text-slate-400 border border-slate-500/20">
          <Clock className="w-3 h-3" /> Coming Soon
        </span>
      );
  }
};

const PluginRegistry = () => {
  const navigate = useNavigate();
  const { isEntitled, currentPlan } = usePlan();

  const handlePluginClick = (plugin: PluginConfig) => {
    if (plugin.status === 'coming_soon') return;
    if (plugin.status === 'paid_addon' && plugin.featureKey && !isEntitled(plugin.featureKey)) return;
    if (plugin.route) navigate(plugin.route);
  };

  return (
    <AppLayout>
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-amber-500/5 to-transparent" />
          <div className="relative px-8 pt-10 pb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/20">
                <Plug className="w-6 h-6" />
              </div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Seller Plugins</h1>
            </div>
            <p className="text-slate-400 text-base max-w-xl mt-2">
              Supercharge your Etsy shop with purpose-built tools — from order management to AI-powered marketing automation.
            </p>
          </div>
        </div>

        {/* Plugin Grid */}
        <div className="px-8 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {plugins.map((plugin) => {
              const isLocked =
                plugin.status === 'paid_addon' &&
                !!plugin.featureKey &&
                !isEntitled(plugin.featureKey);

              const isClickable =
                plugin.status !== 'coming_soon' && !isLocked && !!plugin.route;

              return (
                <div
                  key={plugin.id}
                  onClick={() => handlePluginClick(plugin)}
                  className={`group relative rounded-2xl border transition-all duration-300 ${
                    isClickable
                      ? 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20 cursor-pointer hover:shadow-xl hover:shadow-black/20'
                      : isLocked
                      ? 'border-white/10 bg-white/[0.03] cursor-default'
                      : 'border-white/5 bg-white/[0.01] opacity-70 cursor-default'
                  }`}
                >
                  {/* Gradient glow on hover */}
                  {isClickable && (
                    <div className={`absolute -inset-px rounded-2xl bg-gradient-to-br ${plugin.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300 blur-sm`} />
                  )}

                  {/* Lock overlay for paid_addon without entitlement */}
                  {isLocked && (
                    <div className="absolute inset-0 rounded-2xl bg-black/40 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center gap-3 p-6">
                      <div className="p-3 rounded-full bg-white/10 border border-white/20">
                        <Lock className="w-6 h-6 text-white/70" />
                      </div>
                      <div className="text-center">
                        <p className="text-white/90 font-semibold text-sm mb-0.5">
                          {plugin.upgradeMinPlan
                            ? `Requires ${plugin.upgradeMinPlan} plan`
                            : 'Paid Add-on'}
                        </p>
                        <p className="text-white/50 text-xs">Your plan: {currentPlan}</p>
                      </div>
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white border-0 text-xs h-8 px-4"
                        onClick={(e) => { e.stopPropagation(); navigate('/settings/billing'); }}
                      >
                        Upgrade to unlock
                      </Button>
                    </div>
                  )}

                  <div className="relative p-6">
                    {/* Top row: icon + status */}
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className={`p-3 rounded-xl bg-gradient-to-br ${plugin.gradient} text-white shadow-lg`}
                        style={{ boxShadow: `0 8px 24px ${plugin.color}22` }}
                      >
                        {plugin.icon}
                      </div>
                      {statusBadge(plugin.status)}
                    </div>

                    {/* Name and description */}
                    <h3 className="text-lg font-semibold text-white mb-1.5">{plugin.name}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed mb-4">{plugin.description}</p>

                    {/* Features */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {plugin.features.slice(0, 4).map((feature) => (
                        <span
                          key={feature}
                          className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/5 text-slate-300 border border-white/5"
                        >
                          {feature}
                        </span>
                      ))}
                      {plugin.features.length > 4 && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-500">
                          +{plugin.features.length - 4} more
                        </span>
                      )}
                    </div>

                    {/* Action */}
                    {isClickable ? (
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-orange-400 group-hover:text-orange-300 transition-colors">
                          {plugin.status === 'active' ? 'Open Dashboard' : 'Open Plugin'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-orange-400 group-hover:translate-x-1 transition-transform" />
                      </div>
                    ) : isLocked ? (
                      <div className="flex items-center gap-1.5 text-slate-500 text-sm">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Upgrade to unlock</span>
                      </div>
                    ) : (
                      <div className="text-sm text-slate-500 italic">Coming soon</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default PluginRegistry;
