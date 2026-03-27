/**
 * Agent Controller
 * -----------------
 * REST API for AI agent CRUD operations.
 *
 * Base path: /api/agents
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { AgentService } from './agent.service';
import { CreateAgentDto, UpdateAgentDto } from './agent.types';

@Controller('agents')
export class AgentController {
  private readonly logger = new Logger(AgentController.name);

  constructor(private readonly agentService: AgentService) {}

  // =========================================================================
  // LIST
  // =========================================================================

  @Get()
  async list(
    @Query('tenantId') tenantId?: string,
    @Query('limit') limit?: string,
  ) {
    const tid = tenantId || 'default-tenant';
    const agents = await this.agentService.listByTenant(tid, limit ? parseInt(limit, 10) : 50);

    return {
      success: true,
      agents,
      count: agents.length,
    };
  }

  // =========================================================================
  // GET ONE
  // =========================================================================

  @Get(':id')
  async getOne(@Param('id') id: string) {
    try {
      const agent = await this.agentService.getById(id);
      return { success: true, agent };
    } catch (err) {
      throw new HttpException(
        (err as Error).message || 'Agent not found',
        HttpStatus.NOT_FOUND,
      );
    }
  }

  // =========================================================================
  // CREATE
  // =========================================================================

  @Post()
  async create(@Body() body: CreateAgentDto & { tenantId?: string }) {
    const tenantId = body.tenantId || 'default-tenant';
    this.logger.log(`Creating agent "${body.name}" for tenant ${tenantId}`);

    try {
      const agent = await this.agentService.create(tenantId, body);
      return {
        success: true,
        agent,
        message: `Agent "${agent.name}" created${agent.vapiAssistantId ? ' and synced with Vapi' : ''}`,
      };
    } catch (err) {
      throw new HttpException(
        (err as Error).message || 'Failed to create agent',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // =========================================================================
  // UPDATE
  // =========================================================================

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: UpdateAgentDto) {
    this.logger.log(`Updating agent ${id}`);

    try {
      const agent = await this.agentService.update(id, body);
      return { success: true, agent, message: 'Agent updated' };
    } catch (err) {
      throw new HttpException(
        (err as Error).message || 'Failed to update agent',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // =========================================================================
  // DELETE
  // =========================================================================

  @Delete(':id')
  async remove(@Param('id') id: string) {
    this.logger.log(`Deleting agent ${id}`);

    const deleted = await this.agentService.delete(id);
    if (!deleted) {
      throw new HttpException('Agent not found', HttpStatus.NOT_FOUND);
    }
    return { success: true, message: 'Agent deleted' };
  }
}
