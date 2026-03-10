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
}
