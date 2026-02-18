/**
 * CRM Controller
 * 
 * REST API for the CRM plugin module.
 * All endpoints are under /api/crm/
 */

import { Controller, Get, Post, Put, Delete, Body, Param, Query, Logger, HttpCode, HttpStatus } from '@nestjs/common';
import { CrmService } from './crm.service';
import { ContactCreateDto, ContactUpdateDto, DealCreateDto, DealUpdateDto, ActivityCreateDto, ContactStatus } from './crm.types';

@Controller('crm')
export class CrmController {
    private readonly logger = new Logger(CrmController.name);

    constructor(private readonly crmService: CrmService) { }

    // ========================================================================
    // CONTACTS
    // ========================================================================

    @Get('contacts')
    async getContacts(
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('search') search?: string,
        @Query('status') status?: ContactStatus,
        @Query('sortBy') sortBy?: string,
        @Query('sortOrder') sortOrder?: 'asc' | 'desc',
    ) {
        return this.crmService.getContacts({
            page: page ? parseInt(page, 10) : undefined,
            limit: limit ? parseInt(limit, 10) : undefined,
            search,
            status,
            sortBy,
            sortOrder,
        });
    }

    @Get('contacts/:id')
    async getContact(@Param('id') id: string) {
        const contact = await this.crmService.getContact(id);
        if (!contact) {
            return { error: 'Contact not found', statusCode: 404 };
        }
        return contact;
    }

    @Post('contacts')
    @HttpCode(HttpStatus.CREATED)
    async createContact(@Body() dto: ContactCreateDto) {
        this.logger.log(`Creating contact: ${dto.name}`);
        return this.crmService.createContact(dto);
    }

    @Put('contacts/:id')
    async updateContact(@Param('id') id: string, @Body() dto: ContactUpdateDto) {
        const contact = await this.crmService.updateContact(id, dto);
        if (!contact) {
            return { error: 'Contact not found', statusCode: 404 };
        }
        return contact;
    }

    @Delete('contacts/:id')
    async deleteContact(@Param('id') id: string) {
        const success = await this.crmService.deleteContact(id);
        return { success };
    }

    // ========================================================================
    // DEALS
    // ========================================================================

    @Get('deals')
    async getDeals(@Query('stage') stage?: string) {
        return this.crmService.getDeals(stage);
    }

    @Post('deals')
    @HttpCode(HttpStatus.CREATED)
    async createDeal(@Body() dto: DealCreateDto) {
        this.logger.log(`Creating deal: ${dto.title}`);
        return this.crmService.createDeal(dto);
    }

    @Put('deals/:id')
    async updateDeal(@Param('id') id: string, @Body() dto: DealUpdateDto) {
        const deal = await this.crmService.updateDeal(id, dto);
        if (!deal) {
            return { error: 'Deal not found', statusCode: 404 };
        }
        return deal;
    }

    // ========================================================================
    // ACTIVITIES
    // ========================================================================

    @Get('activities')
    async getActivities(
        @Query('contactId') contactId?: string,
        @Query('dealId') dealId?: string,
    ) {
        return this.crmService.getActivities(contactId, dealId);
    }

    @Post('activities')
    @HttpCode(HttpStatus.CREATED)
    async createActivity(@Body() dto: ActivityCreateDto) {
        return this.crmService.createActivity(dto);
    }

    // ========================================================================
    // DASHBOARD
    // ========================================================================

    @Get('dashboard')
    async getDashboard() {
        try {
            return await this.crmService.getDashboardStats();
        } catch (error) {
            this.logger.warn(`Dashboard stats failed: ${(error as Error).message}`);
            // Return demo stats as fallback
            return {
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
                    { source: 'Cold Outreach', count: 1 },
                ],
            };
        }
    }

    // ========================================================================
    // SEED
    // ========================================================================

    @Post('seed')
    async seedDemoData() {
        this.logger.log('Seeding CRM demo data...');
        const result = await this.crmService.seedDemoData();
        return { success: true, ...result };
    }
}
