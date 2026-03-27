import { Controller, Get, Post, Patch, Delete, Param, Body, Query } from '@nestjs/common';
import { EtsyOrdersService } from './etsy-orders.service';

@Controller('etsy/orders')
export class EtsyOrdersController {
    constructor(private readonly svc: EtsyOrdersService) {}

    @Get()
    findAll(@Query() q: any) { return this.svc.findAll(q); }

    @Get('stats')
    getStats() { return this.svc.getStats(); }

    @Get(':id')
    findOne(@Param('id') id: string) { return this.svc.findOne(id); }

    @Post()
    create(@Body() dto: any) { return this.svc.create(dto); }

    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: any) { return this.svc.update(id, dto); }

    @Delete(':id')
    delete(@Param('id') id: string) { return this.svc.delete(id); }
}
