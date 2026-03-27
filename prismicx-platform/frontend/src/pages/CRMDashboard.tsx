/**
 * CRM Dashboard
 * 
 * Enhanced CRM dashboard that fetches live data from /api/crm/dashboard.
 * Shows KPIs, contacts table, deal pipeline breakdown, and activity feed.
 * Falls back to hardcoded demo data when API is unavailable.
 */

import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from "react-i18next";
import { useNavigate } from 'react-router-dom';
import {
    Users, UserPlus, DollarSign, TrendingUp, BarChart3,
    Search, Plus, ChevronRight, ArrowUpRight, ArrowDownRight,
    Phone, Mail, Tag, Building2, Activity, RefreshCw,
    Filter as FilterIcon, Download, MessageSquare, Handshake,
} from 'lucide-react';
import AppLayout from '@/components/AppLayout';
import { useToast } from '@/hooks/use-toast';
import type { Contact, CRMDashboardStats, PaginatedResult, Activity as ActivityType } from '@/services/crm';
import * as crmService from '@/services/crm';

const isCrmStatus = (
    value: string,
): value is 'lead' | 'qualified' | 'customer' | 'churned' | 'inactive' => {
    return (
        value === 'lead' ||
        value === 'qualified' ||
        value === 'customer' ||
        value === 'churned' ||
        value === 'inactive'
    );
};

// ============================================================================
// FALLBACK DATA (used when API unavailable)
// ============================================================================

const FALLBACK_STATS: CRMDashboardStats = {
    totalContacts: 20,
    totalLeads: 8,
    qualifiedLeads: 6,
    totalDeals: 10,
    dealsWonValue: 115500,
    dealsWonCount: 3,
    conversionRate: 25,
    recentActivities: [],
    pipelineBreakdown: [
        { stage: 'new', count: 2, value: 7500 },
        { stage: 'qualified', count: 2, value: 57000 },
        { stage: 'proposal', count: 2, value: 60000 },
        { stage: 'negotiation', count: 1, value: 78000 },
        { stage: 'won', count: 3, value: 115500 },
    ],
    leadSources: [
        { source: 'Website', count: 7 },
        { source: 'Referral', count: 4 },
        { source: 'Social', count: 3 },
        { source: 'Event', count: 3 },
        { source: 'LinkedIn', count: 2 },
    ],
};

const STAGE_COLORS: Record<string, string> = {
    new: '#6366f1',
    qualified: '#8b5cf6',
    proposal: '#a855f7',
    negotiation: '#d946ef',
    won: '#22c55e',
    lost: '#ef4444',
};

const STAGE_LABELS: Record<string, string> = {
    new: 'New',
    qualified: 'Qualified',
    proposal: 'Proposal',
    negotiation: 'Negotiation',
    won: 'Won',
    lost: 'Lost',
};

const STATUS_COLORS: Record<string, string> = {
    lead: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    qualified: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
    customer: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    churned: 'bg-red-500/15 text-red-400 border-red-500/20',
    inactive: 'bg-slate-500/15 text-slate-400 border-slate-500/20',
};

const ACTIVITY_ICONS: Record<string, React.ReactNode> = {
    email: <Mail className="w-3.5 h-3.5" />,
    call: <Phone className="w-3.5 h-3.5" />,
    meeting: <Handshake className="w-3.5 h-3.5" />,
    note: <MessageSquare className="w-3.5 h-3.5" />,
    task: <Tag className="w-3.5 h-3.5" />,
    deal_update: <DollarSign className="w-3.5 h-3.5" />,
};

const formatCurrency = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
    return `$${val}`;
};

const timeAgo = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
};

// ============================================================================
// COMPONENTS
// ============================================================================

const KPICard = ({ title, value, subtitle, icon, trend, trendDirection }: {
    title: string;
    value: string;
    subtitle?: string;
    icon: React.ReactNode;
    trend?: string;
    trendDirection?: 'up' | 'down';
}) => (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 hover:bg-white/[0.05] transition-colors">
        <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-lg bg-white/5">
                {icon}
            </div>
            {trend && (
                <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${trendDirection === 'up' ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                    {trendDirection === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {trend}
                </span>
            )}
        </div>
        <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
        <p className="text-xs text-slate-400 mt-1">{title}</p>
        {subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>}
    </div>
);

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const CRMDashboard = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { toast } = useToast();
    const [stats, setStats] = useState<CRMDashboardStats>(FALLBACK_STATS);
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [isLive, setIsLive] = useState(false);
    const [loading, setLoading] = useState(true);
    const [contactsPage, setContactsPage] = useState(1);
    const [totalContacts, setTotalContacts] = useState(0);

    // Add Contact Modal state
    const [showAddModal, setShowAddModal] = useState(false);
    const [addFormData, setAddFormData] = useState({
        name: '', email: '', phone: '', company: '',
        status: 'lead' as 'lead' | 'qualified' | 'customer' | 'churned' | 'inactive',
        source: '', score: 0, notes: '',
    });
    const [addLoading, setAddLoading] = useState(false);
    const [addError, setAddError] = useState('');

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [dashStats, contactsResult] = await Promise.all([
                crmService.getDashboardStats(),
                crmService.getContacts({
                    page: contactsPage,
                    limit: 10,
                    search: searchTerm || undefined,
                    status: statusFilter || undefined,
                }),
            ]);
            setStats(dashStats);
            setContacts(contactsResult.data);
            setTotalContacts(contactsResult.total);
            setIsLive(true);
        } catch (err) {
            console.warn('CRM API unavailable, using fallback data:', err);
            setStats(FALLBACK_STATS);
            setContacts([]);
            setTotalContacts(0);
            setIsLive(false);
        } finally {
            setLoading(false);
        }
    }, [contactsPage, searchTerm, statusFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSeedData = async () => {
        try {
            await crmService.seedDemoData();
            await fetchData();
        } catch (err) {
            console.error('Failed to seed data:', err);
        }
    };

    const handleAddContact = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!addFormData.name || !addFormData.email) {
            setAddError('Name and Email are required.');
            return;
        }
        setAddLoading(true);
        setAddError('');
        try {
            await crmService.createContact({
                ...addFormData,
                score: Number(addFormData.score) || 0,
            });
            setShowAddModal(false);
            setAddFormData({
                name: '', email: '', phone: '', company: '',
                status: 'lead', source: '', score: 0, notes: '',
            });
            await fetchData();
        } catch (err) {
            setAddError(`Failed to create contact: ${(err as Error).message}`);
        } finally {
            setAddLoading(false);
        }
    };

    const totalPipelineValue = stats.pipelineBreakdown.reduce((sum, s) => sum + s.value, 0);

    return (
        <AppLayout>
            <div className="flex-1 overflow-auto">
                {/* Add Contact Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
                        <div className="w-full max-w-lg mx-4 rounded-xl border border-white/10 bg-[#1a1d23] shadow-2xl" onClick={e => e.stopPropagation()}>
                            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                                    <UserPlus className="w-5 h-5 text-emerald-400" /> Add New Contact
                                </h2>
                                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white transition-colors text-xl leading-none">&times;</button>
                            </div>
                            <form onSubmit={handleAddContact} className="p-6 space-y-4">
                                {addError && (
                                    <div className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">{addError}</div>
                                )}
                                <div className="grid grid-cols-2 gap-4">
                                    <label className="block">
                                        <span className="text-xs text-slate-400 mb-1 block">Name *</span>
                                        <input type="text" value={addFormData.name} onChange={e => setAddFormData(p => ({ ...p, name: e.target.value }))}
                                            className="w-full px-3 py-2 rounded-lg text-sm bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors" placeholder="John Doe" />
                                    </label>
                                    <label className="block">
                                        <span className="text-xs text-slate-400 mb-1 block">Email *</span>
                                        <input type="email" value={addFormData.email} onChange={e => setAddFormData(p => ({ ...p, email: e.target.value }))}
                                            className="w-full px-3 py-2 rounded-lg text-sm bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors" placeholder="john@example.com" />
                                    </label>
                                    <label className="block">
                                        <span className="text-xs text-slate-400 mb-1 block">Phone</span>
                                        <input type="text" value={addFormData.phone} onChange={e => setAddFormData(p => ({ ...p, phone: e.target.value }))}
                                            className="w-full px-3 py-2 rounded-lg text-sm bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors" placeholder="+1-555-0100" />
                                    </label>
                                    <label className="block">
                                        <span className="text-xs text-slate-400 mb-1 block">Company</span>
                                        <input type="text" value={addFormData.company} onChange={e => setAddFormData(p => ({ ...p, company: e.target.value }))}
                                            className="w-full px-3 py-2 rounded-lg text-sm bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors" placeholder="Acme Corp" />
                                    </label>
                                    <label className="block">
                                        <span className="text-xs text-slate-400 mb-1 block">Status</span>
                                        <select value={addFormData.status} onChange={e => {
                                            const next = e.target.value;
                                            if (!isCrmStatus(next)) return;
                                            setAddFormData(p => ({ ...p, status: next }));
                                        }}
                                            className="w-full px-3 py-2 rounded-lg text-sm bg-white/5 border border-white/10 text-slate-300 focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none cursor-pointer">
                                            <option value="lead">Lead</option>
                                            <option value="qualified">Qualified</option>
                                            <option value="customer">Customer</option>
                                            <option value="churned">Churned</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                    </label>
                                    <label className="block">
                                        <span className="text-xs text-slate-400 mb-1 block">Source</span>
                                        <input type="text" value={addFormData.source} onChange={e => setAddFormData(p => ({ ...p, source: e.target.value }))}
                                            className="w-full px-3 py-2 rounded-lg text-sm bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors" placeholder="Website, Referral..." />
                                    </label>
                                    <label className="block">
                                        <span className="text-xs text-slate-400 mb-1 block">Score (0-100)</span>
                                        <input type="number" min="0" max="100" value={addFormData.score} onChange={e => setAddFormData(p => ({ ...p, score: Number(e.target.value) }))}
                                            className="w-full px-3 py-2 rounded-lg text-sm bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors" />
                                    </label>
                                </div>
                                <label className="block">
                                    <span className="text-xs text-slate-400 mb-1 block">Notes</span>
                                    <textarea value={addFormData.notes} onChange={e => setAddFormData(p => ({ ...p, notes: e.target.value }))} rows={2}
                                        className="w-full px-3 py-2 rounded-lg text-sm bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors resize-none" placeholder="Optional notes..." />
                                </label>
                                <div className="flex items-center justify-end gap-3 pt-2">
                                    <button type="button" onClick={() => setShowAddModal(false)}
                                        className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={addLoading}
                                        className="px-4 py-2 rounded-lg text-xs font-medium bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-600 hover:to-teal-700 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50 flex items-center gap-1.5">
                                        {addLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                                        {addLoading ? 'Creating...' : 'Create Contact'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Header */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/10 via-teal-600/5 to-transparent" />
                    <div className="relative px-8 pt-8 pb-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20">
                                        <Users className="w-6 h-6" />
                                    </div>
                                    <h1 className="text-2xl font-bold text-white tracking-tight">{t('moduleConfig.crm.title')}</h1>
                                    {isLive ? (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> {t('crmDashboard.live')}
                                        </span>
                                    ) : (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/20">
                                            {t('crmDashboard.demoMode')}
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-slate-400">{t('crmDashboard.subtitle')}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleSeedData}
                                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center gap-1.5"
                                >
                                    <Download className="w-3.5 h-3.5" /> {t('crmDashboard.seedData')}
                                </button>
                                <button
                                    onClick={fetchData}
                                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center gap-1.5"
                                >
                                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> {t('crmDashboard.refresh')}
                                </button>
                                <button onClick={() => setShowAddModal(true)} className="px-4 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-600 hover:to-teal-700 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5">
                                    <Plus className="w-3.5 h-3.5" /> {t('crmDashboard.addContact')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-8 pb-8 space-y-6">
                    {/* KPIs */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <KPICard
                            title={t('crmDashboard.kpi.totalContacts')}
                            value={String(stats.totalContacts)}
                            icon={<Users className="w-4 h-4 text-indigo-400" />}
                            trend="+12%"
                            trendDirection="up"
                        />
                        <KPICard
                            title={t('crmDashboard.kpi.qualifiedLeads')}
                            value={String(stats.qualifiedLeads)}
                            subtitle={t('crmDashboard.kpi.leadsTotal', { count: stats.totalLeads })}
                            icon={<UserPlus className="w-4 h-4 text-purple-400" />}
                            trend="+5"
                            trendDirection="up"
                        />
                        <KPICard
                            title={t('crmDashboard.kpi.dealsWonValue')}
                            value={formatCurrency(stats.dealsWonValue)}
                            subtitle={t('crmDashboard.kpi.dealsClosed', { count: stats.dealsWonCount })}
                            icon={<DollarSign className="w-4 h-4 text-emerald-400" />}
                            trend="+23%"
                            trendDirection="up"
                        />
                        <KPICard
                            title={t('crmDashboard.kpi.conversionRate')}
                            value={`${stats.conversionRate}%`}
                            subtitle={t('crmDashboard.kpi.leadsToCustomers')}
                            icon={<TrendingUp className="w-4 h-4 text-teal-400" />}
                            trend="+2%"
                            trendDirection="up"
                        />
                    </div>

                    {/* Middle Row: Pipeline + Sources */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                        {/* Deal Pipeline */}
                        <div className="lg:col-span-2 rounded-xl border border-white/10 bg-white/[0.03] p-6">
                            <div className="flex items-center justify-between mb-5">
                                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                                    <BarChart3 className="w-4 h-4 text-indigo-400" /> {t('crmDashboard.pipeline.title')}
                                </h2>
                                <span className="text-xs text-slate-500">{t('crmDashboard.pipeline.summary', { count: stats.totalDeals, value: formatCurrency(totalPipelineValue) })}</span>
                            </div>
                            <div className="space-y-3">
                                {stats.pipelineBreakdown.map((stage) => {
                                    const pct = totalPipelineValue > 0 ? (stage.value / totalPipelineValue) * 100 : 0;
                                    return (
                                        <div key={stage.stage} className="group">
                                            <div className="flex items-center justify-between text-xs mb-1.5">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: STAGE_COLORS[stage.stage] || '#6b7280' }} />
                                                    <span className="text-slate-300 font-medium">{t(`crmDashboard.pipeline.stages.${stage.stage}`) || STAGE_LABELS[stage.stage] || stage.stage}</span>
                                                    <span className="text-slate-500">({stage.count})</span>
                                                </div>
                                                <span className="text-slate-400 font-medium">{formatCurrency(stage.value)}</span>
                                            </div>
                                            <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full transition-all duration-700 group-hover:brightness-125"
                                                    style={{ width: `${Math.max(pct, 2)}%`, backgroundColor: STAGE_COLORS[stage.stage] || '#6b7280' }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Lead Sources */}
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
                            <h2 className="text-sm font-semibold text-white mb-5 flex items-center gap-2">
                                <Activity className="w-4 h-4 text-purple-400" /> {t('crmDashboard.sources.title')}
                            </h2>
                            <div className="space-y-3">
                                {stats.leadSources.map((src, idx) => {
                                    const maxCount = Math.max(...stats.leadSources.map(s => s.count));
                                    const pct = maxCount > 0 ? (src.count / maxCount) * 100 : 0;
                                    const colors = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e'];
                                    return (
                                        <div key={src.source}>
                                            <div className="flex items-center justify-between text-xs mb-1">
                                                <span className="text-slate-300">{src.source}</span>
                                                <span className="text-slate-500">{src.count}</span>
                                            </div>
                                            <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full transition-all duration-500"
                                                    style={{ width: `${pct}%`, backgroundColor: colors[idx % colors.length] }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Contacts Table + Activity Feed */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                        {/* Contacts Table */}
                        <div className="lg:col-span-2 rounded-xl border border-white/10 bg-white/[0.03]">
                            <div className="p-5 border-b border-white/5">
                                <div className="flex items-center justify-between mb-3">
                                    <h2 className="text-sm font-semibold text-white">{t('crmDashboard.contacts.title')}</h2>
                                    <span className="text-xs text-slate-500">{t('crmDashboard.contacts.total', { count: totalContacts })}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="relative flex-1">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                                        <input
                                            type="text"
                                            placeholder={t('crmDashboard.contacts.searchPlaceholder')}
                                            value={searchTerm}
                                            onChange={(e) => { setSearchTerm(e.target.value); setContactsPage(1); }}
                                            className="w-full pl-9 pr-3 py-2 rounded-lg text-xs bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-white/20 transition-colors"
                                        />
                                    </div>
                                    <select
                                        value={statusFilter}
                                        onChange={(e) => { setStatusFilter(e.target.value); setContactsPage(1); }}
                                        className="px-3 py-2 rounded-lg text-xs bg-white/5 border border-white/10 text-slate-300 focus:outline-none focus:border-white/20 transition-colors appearance-none cursor-pointer"
                                    >
                                        <option value="">{t('crmDashboard.contacts.filterAll')}</option>
                                        <option value="lead">{t('crmDashboard.contacts.status.lead')}</option>
                                        <option value="qualified">{t('crmDashboard.contacts.status.qualified')}</option>
                                        <option value="customer">{t('crmDashboard.contacts.status.customer')}</option>
                                        <option value="churned">{t('crmDashboard.contacts.status.churned')}</option>
                                    </select>
                                </div>
                            </div>

                            {/* Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-white/5">
                                            <th className="text-left text-[11px] font-medium text-slate-500 uppercase tracking-wider px-5 py-3">{t('crmDashboard.contacts.table.name')}</th>
                                            <th className="text-left text-[11px] font-medium text-slate-500 uppercase tracking-wider px-5 py-3">{t('crmDashboard.contacts.table.company')}</th>
                                            <th className="text-left text-[11px] font-medium text-slate-500 uppercase tracking-wider px-5 py-3">{t('crmDashboard.contacts.table.status')}</th>
                                            <th className="text-left text-[11px] font-medium text-slate-500 uppercase tracking-wider px-5 py-3">{t('crmDashboard.contacts.table.score')}</th>
                                            <th className="text-left text-[11px] font-medium text-slate-500 uppercase tracking-wider px-5 py-3">{t('crmDashboard.contacts.table.source')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {contacts.length > 0 ? contacts.map((contact) => (
                                            <tr key={contact.id || contact._id} className="border-b border-white/[0.03] hover:bg-white/[0.03] transition-colors cursor-pointer group"
                                                onClick={() => toast({ title: contact.name, description: `${contact.email} — ${contact.company || 'No company'} — Score: ${contact.score || 0}` })}>
                                                <td className="px-5 py-3">
                                                    <div>
                                                        <p className="text-sm text-white font-medium group-hover:text-indigo-300 transition-colors">{contact.name}</p>
                                                        <p className="text-[11px] text-slate-500">{contact.email}</p>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                                        <Building2 className="w-3 h-3" /> {contact.company || '—'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${STATUS_COLORS[contact.status] || STATUS_COLORS.inactive}`}>
                                                        {t(`crmDashboard.contacts.status.${contact.status}`) || contact.status}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-12 h-1 rounded-full bg-white/5 overflow-hidden">
                                                            <div
                                                                className="h-full rounded-full"
                                                                style={{
                                                                    width: `${contact.score || 0}%`,
                                                                    backgroundColor: (contact.score || 0) > 70 ? '#22c55e' : (contact.score || 0) > 40 ? '#f59e0b' : '#ef4444',
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="text-[11px] text-slate-400">{contact.score || 0}</span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <span className="text-xs text-slate-400">{contact.source || '—'}</span>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={5} className="text-center py-10 text-sm text-slate-500">
                                                    {loading ? t('common.loading') : isLive ? t('crmDashboard.contacts.table.noContacts') : t('crmDashboard.contacts.table.connectMongo')}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {totalContacts > 10 && (
                                <div className="flex items-center justify-between px-5 py-3 border-t border-white/5">
                                    <span className="text-xs text-slate-500">
                                        {t('crmDashboard.contacts.pagination.pageInfo', { page: contactsPage, total: Math.ceil(totalContacts / 10) })}
                                    </span>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => setContactsPage(p => Math.max(1, p - 1))}
                                            disabled={contactsPage <= 1}
                                            className="px-2.5 py-1 rounded text-xs text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                        >
                                            {t('crmDashboard.contacts.pagination.prev')}
                                        </button>
                                        <button
                                            onClick={() => setContactsPage(p => p + 1)}
                                            disabled={contactsPage >= Math.ceil(totalContacts / 10)}
                                            className="px-2.5 py-1 rounded text-xs text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                        >
                                            {t('crmDashboard.contacts.pagination.next')}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Activity Feed */}
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                            <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                                <Activity className="w-4 h-4 text-emerald-400" /> {t('crmDashboard.activity.title')}
                            </h2>
                            {stats.recentActivities.length > 0 ? (
                                <div className="space-y-3">
                                    {stats.recentActivities.slice(0, 8).map((activity, idx) => (
                                        <div key={idx} className="flex items-start gap-3 group">
                                            <div className="mt-0.5 p-1.5 rounded-md bg-white/5 text-slate-400 group-hover:text-white transition-colors">
                                                {ACTIVITY_ICONS[activity.type] || <Activity className="w-3.5 h-3.5" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs text-slate-300 leading-relaxed truncate">{activity.description}</p>
                                                <p className="text-[10px] text-slate-500 mt-0.5">
                                                    {activity.actor} · {timeAgo(activity.createdAt)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-slate-500 text-center py-6">{t('crmDashboard.activity.empty')}</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
};

export default CRMDashboard;

