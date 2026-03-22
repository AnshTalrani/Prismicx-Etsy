/**
 * Coaches Controller
 * ------------------
 * REST endpoints to expose Coaches data (stored in NocoBase) to the frontend.
 *
 * GET  /api/coaches/clients        — list clients
 * GET  /api/coaches/clients/:id    — get client
 * POST /api/coaches/clients        — add client
 * POST /api/coaches/clients/:id    — update client
 * GET  /api/coaches/sessions       — list sessions
 * POST /api/coaches/sessions       — create session
 * GET  /api/coaches/progress       — list progress logs
 * POST /api/coaches/progress       — log progress
 * GET  /api/coaches/stats          — dashboard stats
 */

import {
    Controller, Get, Post, Delete, Param, Body, Query, HttpCode,
} from '@nestjs/common';
import { CoachesService } from './coaches.service';

@Controller('coaches')
export class CoachesController {
    constructor(private readonly coachesService: CoachesService) {}

    // ── Clients ──────────────────────────────────────────────────────────────

    @Get('clients')
    async listClients(
        @Query('search') search?: string,
        @Query('program') program?: string,
        @Query('limit') limit?: string,
    ) {
        return this.coachesService.getClients({
            search,
            program,
            limit: limit ? parseInt(limit, 10) : 100,
        });
    }

    @Get('clients/:id')
    async getClient(@Param('id') id: string) {
        return this.coachesService.getClientById(id);
    }

    @Post('clients')
    async addClient(@Body() body: any) {
        return this.coachesService.addClient(body);
    }

    @Post('clients/:id')
    async updateClient(@Param('id') id: string, @Body() body: any) {
        return this.coachesService.updateClient(id, body);
    }

    // ── Sessions ─────────────────────────────────────────────────────────────

    @Get('sessions')
    async listSessions(@Query('clientId') clientId?: string) {
        return this.coachesService.getSessions(clientId);
    }

    @Post('sessions')
    async createSession(@Body() body: any) {
        return this.coachesService.createSession(body);
    }

    // ── Progress Logs ────────────────────────────────────────────────────────

    @Get('progress')
    async listProgress(@Query('clientId') clientId?: string) {
        return this.coachesService.getProgressLogs(clientId);
    }

    @Post('progress')
    async logProgress(@Body() body: any) {
        return this.coachesService.logProgress(body);
    }

    // ── Stats ────────────────────────────────────────────────────────────────

    @Get('stats')
    async getStats() {
        const { data: clients, total } = await this.coachesService.getClients({ limit: 1000 });
        const sessions = await this.coachesService.getSessions();
        const progress = await this.coachesService.getProgressLogs();

        const byProgram: Record<string, number> = {};
        for (const c of clients) {
            byProgram[c.program] = (byProgram[c.program] || 0) + 1;
        }

        const avgRating = progress.length > 0
            ? Math.round((progress.reduce((sum, p) => sum + p.rating, 0) / progress.length) * 10) / 10
            : 0;

        return {
            totalClients: total,
            activeClients: clients.filter((c) => c.status === 'active').length,
            totalSessions: sessions.length,
            completedSessions: sessions.filter((s) => s.status === 'completed').length,
            averageProgressRating: avgRating,
            programBreakdown: Object.entries(byProgram).map(([program, count]) => ({ program, count })),
        };
    }

    @Delete('clients/:id')
    @HttpCode(200)
    async deleteClient(@Param('id') id: string) {
        return { success: await this.coachesService.deleteClient(id) };
    }

    // ── Analytics ─────────────────────────────────────────────────────────────

    @Get('analytics')
    async getAnalytics(@Query('range') _range: string = '30d') {
        const { data: clients } = await this.coachesService.getClients({ limit: 10000 });
        const sessions = await this.coachesService.getSessions();
        const progress = await this.coachesService.getProgressLogs();

        // Chart 1: Clients by program (bar)
        const programCounts: Record<string, number> = {};
        for (const c of clients) {
            const p = c.program || 'General';
            programCounts[p] = (programCounts[p] || 0) + 1;
        }
        const programChart = {
            id: 'capacity',
            title: 'Clients by Program',
            type: 'bar' as const,
            data: Object.entries(programCounts).length > 0
                ? Object.entries(programCounts).map(([label, value]) => ({ label, value }))
                : [{ label: 'No clients', value: 0 }],
        };

        // Chart 2: Session status breakdown (progress bars)
        const sessionStatusCounts: Record<string, number> = {};
        for (const s of sessions) {
            const st = s.status || 'scheduled';
            sessionStatusCounts[st] = (sessionStatusCounts[st] || 0) + 1;
        }
        const sessionChart = {
            id: 'completion',
            title: 'Session Status',
            type: 'progress' as const,
            data: Object.entries(sessionStatusCounts).length > 0
                ? Object.entries(sessionStatusCounts).map(([label, value]) => ({
                    label: label.charAt(0).toUpperCase() + label.slice(1),
                    value,
                }))
                : [{ label: 'No sessions yet', value: 0 }],
        };

        // Chart 3: Progress ratings distribution (bar)
        const ratingBuckets: Record<string, number> = { 'Low (1-4)': 0, 'Mid (5-7)': 0, 'High (8-10)': 0 };
        for (const p of progress) {
            if (p.rating <= 4) ratingBuckets['Low (1-4)']++;
            else if (p.rating <= 7) ratingBuckets['Mid (5-7)']++;
            else ratingBuckets['High (8-10)']++;
        }
        const ratingChart = {
            id: 'revenue',
            title: 'Progress Rating Distribution',
            type: 'bar' as const,
            data: Object.entries(ratingBuckets)
                .filter(([, v]) => v > 0)
                .map(([label, value]) => ({ label, value })),
        };
        if (ratingChart.data.length === 0) ratingChart.data = [{ label: 'No logs yet', value: 0 }];

        return { charts: [programChart, sessionChart, ratingChart] };
    }

    // ── Insights ──────────────────────────────────────────────────────────────

    @Get('insights')
    async getInsights() {
        const { data: clients } = await this.coachesService.getClients({ limit: 10000 });
        const sessions = await this.coachesService.getSessions();
        const progress = await this.coachesService.getProgressLogs();

        const insights: Array<{
            id: string; title: string; description: string;
            type: string; priority?: string; actionLabel?: string;
        }> = [];

        // Clients with no sessions
        const clientsWithSessions = new Set(sessions.map((s) => s.clientId));
        const noSessionCount = clients.filter((c) => !clientsWithSessions.has(c._id)).length;
        if (noSessionCount > 0) {
            insights.push({
                id: 'no-sessions',
                title: `${noSessionCount} Client${noSessionCount > 1 ? 's' : ''} Have No Sessions`,
                description: `${noSessionCount} active client${noSessionCount > 1 ? 's have' : ' has'} no sessions scheduled. Book a session to get started.`,
                type: 'warning',
                priority: noSessionCount > 3 ? 'high' : 'medium',
                actionLabel: 'Book Session',
            });
        }

        // Low progress ratings
        const lowProgress = progress.filter((p) => p.rating < 5);
        if (lowProgress.length > 0) {
            const affectedClients = new Set(lowProgress.map((p) => p.clientId)).size;
            insights.push({
                id: 'low-ratings',
                title: `${affectedClients} Client${affectedClients > 1 ? 's' : ''} Showing Low Progress`,
                description: `${lowProgress.length} log${lowProgress.length > 1 ? 's' : ''} with rating below 5. Schedule check-ins to understand blockers.`,
                type: 'warning',
                priority: 'high',
                actionLabel: 'Schedule Follow-up',
            });
        }

        // Completed sessions ratio
        const completedSessions = sessions.filter((s) => s.status === 'completed').length;
        if (sessions.length > 0) {
            const ratio = Math.round((completedSessions / sessions.length) * 100);
            insights.push({
                id: 'completion-rate',
                title: `${ratio}% Session Completion Rate`,
                description: `${completedSessions} of ${sessions.length} sessions completed${ratio >= 80 ? ' — excellent retention!' : '.'}`,
                type: ratio >= 80 ? 'success' : 'trend',
            });
        }

        // High-performing clients
        const highProgress = progress.filter((p) => p.rating >= 8);
        if (highProgress.length > 0) {
            const topClients = new Set(highProgress.map((p) => p.clientId)).size;
            insights.push({
                id: 'high-performers',
                title: `${topClients} High-Performing Client${topClients > 1 ? 's' : ''}`,
                description: `${topClients} client${topClients > 1 ? 's are' : ' is'} consistently rating 8+ on progress. Consider testimonials or referrals.`,
                type: 'success',
            });
        }

        if (insights.length === 0) {
            insights.push({
                id: 'default',
                title: 'Add Clients to Get Started',
                description: 'Add coaching clients and log sessions to unlock performance insights.',
                type: 'suggestion',
            });
        }

        return { insights };
    }
}
