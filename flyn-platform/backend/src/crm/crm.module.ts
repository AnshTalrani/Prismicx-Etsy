/**
 * CRM Module
 * 
 * NestJS module for the CRM plugin.
 * Provides contacts, deals, activities management via REST API
 * and a CRM executor for workflow integration.
 */

import { Module } from '@nestjs/common';
import { CrmController } from './crm.controller';
import { CrmService } from './crm.service';
import { CRMExecutor } from './crm.executor';

@Module({
    controllers: [CrmController],
    providers: [CrmService, CRMExecutor],
    exports: [CrmService, CRMExecutor],
})
export class CrmModule { }
