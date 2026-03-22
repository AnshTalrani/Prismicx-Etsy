/**
 * Freelancer Controller
 * ---------------------
 * REST endpoints to expose Freelancer data (stored in NocoBase) to the frontend.
 *
 * GET  /api/freelancer/projects       — list projects
 * GET  /api/freelancer/projects/:id   — get project
 * POST /api/freelancer/projects        — create project
 * POST /api/freelancer/projects/:id    — update project
 * GET  /api/freelancer/time-entries   — list time entries
 * POST /api/freelancer/time-entries   — log time
 * GET  /api/freelancer/invoices       — list invoices
 * POST /api/freelancer/invoices       — create invoice
 * GET  /api/freelancer/stats          — dashboard stats
 */

import {
    Controller, Get, Post, Delete, Param, Body, Query, HttpCode,
} from '@nestjs/common';
import { FreelancerService } from './freelancer.service';

@Controller('freelancer')
export class FreelancerController {
    constructor(private readonly freelancerService: FreelancerService) {}

    // ── Projects ─────────────────────────────────────────────────────────────

    @Get('projects')
    async listProjects(
        @Query('search') search?: string,
        @Query('status') status?: string,
        @Query('limit') limit?: string,
    ) {
        return this.freelancerService.getProjects({
            search,
            status,
            limit: limit ? parseInt(limit, 10) : 100,
        });
    }

    @Get('projects/:id')
    async getProject(@Param('id') id: string) {
        return this.freelancerService.getProjectById(id);
    }

    @Post('projects')
    async createProject(@Body() body: any) {
        return this.freelancerService.createProject(body);
    }

    @Post('projects/:id')
    async updateProject(@Param('id') id: string, @Body() body: any) {
        return this.freelancerService.updateProject(id, body);
    }

    // ── Time Entries ─────────────────────────────────────────────────────────

    @Get('time-entries')
    async listTimeEntries(@Query('projectId') projectId?: string) {
        return this.freelancerService.getTimeEntries(projectId);
    }

    @Post('time-entries')
    async logTime(@Body() body: any) {
        return this.freelancerService.logTime(body);
    }

    // ── Invoices ─────────────────────────────────────────────────────────────

    @Get('invoices')
    async listInvoices(@Query('projectId') projectId?: string) {
        return this.freelancerService.getInvoices(projectId);
    }

    @Post('invoices')
    async createInvoice(@Body() body: any) {
        return this.freelancerService.createInvoice(body);
    }

    // ── Stats ────────────────────────────────────────────────────────────────

    @Get('stats')
    async getStats() {
        const { data: projects, total } = await this.freelancerService.getProjects({ limit: 1000 });
        const timeEntries = await this.freelancerService.getTimeEntries();
        const invoices = await this.freelancerService.getInvoices();

        const totalHours = timeEntries.reduce((sum, t) => sum + t.hours, 0);
        const totalRevenue = invoices.filter((i) => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0);
        const outstanding = invoices.filter((i) => i.status === 'sent' || i.status === 'overdue').reduce((sum, i) => sum + i.amount, 0);

        const byStatus: Record<string, number> = {};
        for (const p of projects) {
            byStatus[p.status] = (byStatus[p.status] || 0) + 1;
        }

        return {
            totalProjects: total,
            activeProjects: projects.filter((p) => p.status === 'active').length,
            totalHoursLogged: totalHours,
            totalRevenue,
            outstandingAmount: outstanding,
            projectStatusBreakdown: Object.entries(byStatus).map(([status, count]) => ({ status, count })),
        };
    }

    @Delete('projects/:id')
    @HttpCode(200)
    async deleteProject(@Param('id') id: string) {
        return { success: await this.freelancerService.deleteProject(id) };
    }

    // ── Analytics ─────────────────────────────────────────────────────────────

    @Get('analytics')
    async getAnalytics(@Query('range') _range: string = '30d') {
        const { data: projects } = await this.freelancerService.getProjects({ limit: 10000 });
        const timeEntries = await this.freelancerService.getTimeEntries();
        const invoices = await this.freelancerService.getInvoices();

        // Chart 1: Project status breakdown (donut)
        const statusCounts: Record<string, number> = {};
        for (const p of projects) {
            const s = p.status || 'unknown';
            statusCounts[s] = (statusCounts[s] || 0) + 1;
        }
        const projectChart = {
            id: 'projects',
            title: 'Project Status Breakdown',
            type: 'donut' as const,
            data: Object.entries(statusCounts).length > 0
                ? Object.entries(statusCounts).map(([label, value]) => ({
                    label: label.charAt(0).toUpperCase() + label.slice(1).replace('_', ' '),
                    value,
                }))
                : [{ label: 'No projects', value: 0 }],
        };

        // Chart 2: Invoice status (progress)
        const invoiceStatusRevenue: Record<string, number> = {};
        for (const inv of invoices) {
            const s = inv.status || 'pending';
            invoiceStatusRevenue[s] = (invoiceStatusRevenue[s] || 0) + inv.amount;
        }
        const invoiceChart = {
            id: 'income',
            title: 'Revenue by Invoice Status ($)',
            type: 'progress' as const,
            data: Object.entries(invoiceStatusRevenue).length > 0
                ? Object.entries(invoiceStatusRevenue).map(([label, value]) => ({
                    label: label.charAt(0).toUpperCase() + label.slice(1),
                    value: Math.round(value),
                }))
                : [{ label: 'No invoices', value: 0 }],
        };

        // Chart 3: Billable vs non-billable hours (bar)
        const billableHours = timeEntries.filter((t) => t.billable).reduce((s, t) => s + t.hours, 0);
        const nonBillableHours = timeEntries.filter((t) => !t.billable).reduce((s, t) => s + t.hours, 0);
        const hoursChart = {
            id: 'hours',
            title: 'Hours Logged',
            type: 'bar' as const,
            data: timeEntries.length > 0
                ? [
                    { label: 'Billable', value: Math.round(billableHours * 10) / 10 },
                    { label: 'Non-Billable', value: Math.round(nonBillableHours * 10) / 10 },
                ]
                : [{ label: 'No time entries', value: 0 }],
        };

        return { charts: [projectChart, invoiceChart, hoursChart] };
    }

    // ── Insights ──────────────────────────────────────────────────────────────

    @Get('insights')
    async getInsights() {
        const { data: projects } = await this.freelancerService.getProjects({ limit: 10000 });
        const invoices = await this.freelancerService.getInvoices();
        const timeEntries = await this.freelancerService.getTimeEntries();

        const insights: Array<{
            id: string; title: string; description: string;
            type: string; priority?: string; actionLabel?: string;
        }> = [];

        // Overdue/unpaid invoices
        const overdueInvoices = invoices.filter((i) => i.status === 'overdue');
        if (overdueInvoices.length > 0) {
            const totalOverdue = overdueInvoices.reduce((s, i) => s + i.amount, 0);
            insights.push({
                id: 'overdue-invoices',
                title: `${overdueInvoices.length} Overdue Invoice${overdueInvoices.length > 1 ? 's' : ''}`,
                description: `$${totalOverdue.toLocaleString()} overdue. Send payment reminders immediately.`,
                type: 'warning',
                priority: 'high',
                actionLabel: 'Send Reminder',
            });
        }

        // Sent (unpaid) invoices
        const sentInvoices = invoices.filter((i) => i.status === 'sent' || i.status === 'draft');
        if (sentInvoices.length > 0) {
            const totalPending = sentInvoices.reduce((s, i) => s + i.amount, 0);
            insights.push({
                id: 'pending-invoices',
                title: `$${totalPending.toLocaleString()} Awaiting Payment`,
                description: `${sentInvoices.length} invoice${sentInvoices.length > 1 ? 's are' : ' is'} sent and waiting to be paid.`,
                type: 'trend',
            });
        }

        // Active projects near deadline (no date parsing since stored as string)
        const activeProjects = projects.filter((p) => p.status === 'active').length;
        if (activeProjects > 0) {
            insights.push({
                id: 'active-projects',
                title: `${activeProjects} Active Project${activeProjects > 1 ? 's' : ''} In Progress`,
                description: `Review deadlines and ensure milestones are on track.`,
                type: 'suggestion',
                priority: 'medium',
            });
        }

        // Billable hours ratio
        const totalHours = timeEntries.reduce((s, t) => s + t.hours, 0);
        const billableHours = timeEntries.filter((t) => t.billable).reduce((s, t) => s + t.hours, 0);
        if (totalHours > 0) {
            const ratio = Math.round((billableHours / totalHours) * 100);
            insights.push({
                id: 'billable-ratio',
                title: `${ratio}% Billable Hour Rate`,
                description: `${Math.round(billableHours * 10) / 10}h of ${Math.round(totalHours * 10) / 10}h total are billable${ratio >= 80 ? ' — excellent efficiency!' : '.'}`,
                type: ratio >= 80 ? 'success' : 'suggestion',
            });
        }

        if (insights.length === 0) {
            insights.push({
                id: 'default',
                title: 'Track Your First Project',
                description: 'Create projects, log time, and send invoices to unlock business insights.',
                type: 'suggestion',
            });
        }

        return { insights };
    }
}
