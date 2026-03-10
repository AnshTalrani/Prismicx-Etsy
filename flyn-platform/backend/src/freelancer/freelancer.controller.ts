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
}
