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

        const activeCount = members.filter((m) => m.status === 'active').length;
        const attendanceRate = total > 0 ? Math.round((activeCount / total) * 100) : 0;

        return {
            totalMembers: total,
            activeMembers: activeCount,
            totalDonations,
            donationCount: donations.length,
            upcomingEvents: events.length,
            membershipBreakdown: Object.entries(byType).map(([type, count]) => ({ type, count })),
            attendanceRate: `${attendanceRate}%`,
            engagement: attendanceRate,
        };
    }

    // ── Analytics ─────────────────────────────────────────────────────────────

    @Get('analytics')
    async getAnalytics(@Query('range') _range: string = '30d') {
        const { data: members } = await this.churchService.getMembers({ limit: 10000 });
        const donations = await this.churchService.getDonations();
        const events = await this.churchService.getEvents({ limit: 10000 });

        // Chart 1: Member status breakdown (bar)
        const statusCounts: Record<string, number> = {};
        for (const m of members) {
            const s = m.status || 'unknown';
            statusCounts[s] = (statusCounts[s] || 0) + 1;
        }
        const statusChart = {
            id: 'growth',
            title: 'Member Status Breakdown',
            type: 'bar' as const,
            data: Object.entries(statusCounts).map(([label, value]) => ({
                label: label.charAt(0).toUpperCase() + label.slice(1),
                value,
            })),
        };

        // Chart 2: Giving by donation type (donut)
        const donationByType: Record<string, number> = {};
        for (const d of donations) {
            const cat = (d as any).donationType || (d as any).category || 'General';
            donationByType[cat] = (donationByType[cat] || 0) + d.amount;
        }
        const givingChart = {
            id: 'giving',
            title: 'Giving by Category',
            type: 'donut' as const,
            data: Object.entries(donationByType).length > 0
                ? Object.entries(donationByType).map(([label, value]) => ({ label, value }))
                : [{ label: 'No donations yet', value: 0 }],
        };

        // Chart 3: Discipleship stage distribution (donut)
        const stageCounts: Record<string, number> = {};
        for (const m of members) {
            const stage = m.discipleshipStage || 'Unassigned';
            stageCounts[stage] = (stageCounts[stage] || 0) + 1;
        }
        const stageChart = {
            id: 'smallgroups',
            title: 'Discipleship Stages',
            type: 'donut' as const,
            data: Object.entries(stageCounts).length > 0
                ? Object.entries(stageCounts).map(([label, value]) => ({ label, value }))
                : [{ label: 'No data', value: 0 }],
        };

        // Chart 4: Events by type (bar)
        const eventTypeCounts: Record<string, number> = {};
        for (const e of events) {
            const type = (e as any).eventType || 'service';
            eventTypeCounts[type] = (eventTypeCounts[type] || 0) + 1;
        }
        const eventsChart = {
            id: 'events',
            title: 'Events by Type',
            type: 'bar' as const,
            data: Object.entries(eventTypeCounts).length > 0
                ? Object.entries(eventTypeCounts).map(([label, value]) => ({ label, value }))
                : [{ label: 'No events', value: 0 }],
        };

        return { charts: [statusChart, givingChart, stageChart, eventsChart] };
    }

    // ── Insights ──────────────────────────────────────────────────────────────

    @Get('insights')
    async getInsights() {
        const { data: members, total } = await this.churchService.getMembers({ limit: 10000 });
        const donations = await this.churchService.getDonations();

        const insights: Array<{
            id: string; title: string; description: string;
            type: string; priority?: string; actionLabel?: string;
        }> = [];

        // Inactive members
        const inactiveCount = members.filter((m) => m.status === 'inactive').length;
        if (inactiveCount > 0) {
            insights.push({
                id: 'at-risk',
                title: `${inactiveCount} Member${inactiveCount > 1 ? 's' : ''} At Risk`,
                description: `${inactiveCount} member${inactiveCount > 1 ? 's are' : ' is'} inactive. Consider a personal outreach to re-engage them.`,
                type: 'warning',
                priority: inactiveCount > 10 ? 'high' : 'medium',
                actionLabel: 'View Members',
            });
        }

        // New visitors without discipleship progress
        const newVisitors = members.filter((m) => m.discipleshipStage === 'New Visitor').length;
        if (newVisitors > 0) {
            insights.push({
                id: 'new-visitors',
                title: `${newVisitors} New Visitor${newVisitors > 1 ? 's' : ''} to Nurture`,
                description: `${newVisitors} visitor${newVisitors > 1 ? 's have' : ' has'} not progressed past the "New Visitor" stage. Schedule a follow-up.`,
                type: 'suggestion',
                priority: 'medium',
                actionLabel: 'View Visitors',
            });
        }

        // Giving summary
        const totalGiving = donations.reduce((s, d) => s + d.amount, 0);
        if (totalGiving > 0) {
            insights.push({
                id: 'giving-trend',
                title: `$${totalGiving.toLocaleString()} Total Giving Recorded`,
                description: `${donations.length} donation record${donations.length !== 1 ? 's' : ''} on file across all members.`,
                type: 'trend',
            });
        }

        // High-capacity givers
        const highCapacity = members.filter((m) => m.givingCapacity === 'High').length;
        if (highCapacity > 0) {
            insights.push({
                id: 'high-capacity',
                title: `${highCapacity} High-Capacity Giver${highCapacity > 1 ? 's' : ''} Identified`,
                description: `Consider personalized stewardship conversations with these ${highCapacity} member${highCapacity > 1 ? 's' : ''}.`,
                type: 'success',
            });
        }

        // Active member ratio
        const activeCount = members.filter((m) => m.status === 'active').length;
        if (total > 0) {
            const ratio = Math.round((activeCount / total) * 100);
            if (ratio >= 80) {
                insights.push({
                    id: 'engagement-high',
                    title: `${ratio}% Member Engagement Rate`,
                    description: `Strong engagement! ${activeCount} of ${total} members are active participants.`,
                    type: 'success',
                });
            } else if (ratio < 60 && total > 5) {
                insights.push({
                    id: 'engagement-low',
                    title: `Engagement Below 60%`,
                    description: `Only ${ratio}% of members are active. Consider a membership re-engagement campaign.`,
                    type: 'warning',
                    priority: 'high',
                });
            }
        }

        if (insights.length === 0) {
            insights.push({
                id: 'default',
                title: 'Start Adding Members',
                description: 'Add church members and record donations to unlock AI-powered insights tailored to your congregation.',
                type: 'suggestion',
            });
        }

        return { insights };
    }
}
