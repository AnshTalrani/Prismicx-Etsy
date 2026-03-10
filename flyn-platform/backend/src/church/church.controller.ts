/**
 * Church Controller
 * -----------------
 * REST endpoints to expose Church data (stored in NocoBase) to the frontend.
 *
 * GET  /api/church/members       — list members
 * GET  /api/church/members/:id   — get member
 * POST /api/church/members       — add member
 * POST /api/church/members/:id   — update member
 * GET  /api/church/donations     — list donations
 * POST /api/church/donations     — record donation
 * GET  /api/church/events        — list events
 * POST /api/church/events        — create event
 * GET  /api/church/stats         — dashboard stats
 */

import {
    Controller, Get, Post, Delete, Param, Body, Query, HttpCode,
} from '@nestjs/common';
import { ChurchService } from './church.service';

@Controller('church')
export class ChurchController {
    constructor(private readonly churchService: ChurchService) {}

    // ── Members ──────────────────────────────────────────────────────────────

    @Get('members')
    async listMembers(
        @Query('search') search?: string,
        @Query('membershipType') membershipType?: string,
        @Query('limit') limit?: string,
    ) {
        return this.churchService.getMembers({
            search,
            membershipType,
            limit: limit ? parseInt(limit, 10) : 100,
        });
    }

    @Get('members/:id')
    async getMember(@Param('id') id: string) {
        return this.churchService.getMemberById(id);
    }

    @Post('members')
    async addMember(@Body() body: any) {
        return this.churchService.addMember(body);
    }

    @Post('members/:id')
    async updateMember(@Param('id') id: string, @Body() body: any) {
        return this.churchService.updateMember(id, body);
    }

    // ── Donations ────────────────────────────────────────────────────────────

    @Get('donations')
    async listDonations(@Query('memberId') memberId?: string) {
        return this.churchService.getDonations(memberId);
    }

    @Post('donations')
    async recordDonation(@Body() body: any) {
        return this.churchService.recordDonation(body);
    }

    // ── Events ───────────────────────────────────────────────────────────────

    @Get('events')
    async listEvents(
        @Query('eventType') eventType?: string,
        @Query('limit') limit?: string,
    ) {
        return this.churchService.getEvents({
            eventType,
            limit: limit ? parseInt(limit, 10) : 100,
        });
    }

    @Post('events')
    async createEvent(@Body() body: any) {
        return this.churchService.createEvent(body);
    }

    @Delete('members/:id')
    @HttpCode(200)
    async deleteMember(@Param('id') id: string) {
        return { success: await this.churchService.deleteMember(id) };
    }

    @Delete('events/:id')
    @HttpCode(200)
    async deleteEvent(@Param('id') id: string) {
        return { success: await this.churchService.deleteEvent(id) };
    }

    // ── Stats ────────────────────────────────────────────────────────────────

    @Get('stats')
    async getStats() {
        const { data: members, total } = await this.churchService.getMembers({ limit: 1000 });
        const donations = await this.churchService.getDonations();
        const events = await this.churchService.getEvents({ limit: 1000 });

        const totalDonations = donations.reduce((sum, d) => sum + d.amount, 0);

        const byType: Record<string, number> = {};
        for (const m of members) {
            byType[m.membershipType] = (byType[m.membershipType] || 0) + 1;
        }

        return {
            totalMembers: total,
            activeMembers: members.filter((m) => m.status === 'active').length,
            totalDonations,
            donationCount: donations.length,
            upcomingEvents: events.length,
            membershipBreakdown: Object.entries(byType).map(([type, count]) => ({ type, count })),
        };
    }
}
