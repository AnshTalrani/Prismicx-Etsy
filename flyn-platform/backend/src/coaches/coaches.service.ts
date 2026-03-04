/**
 * Coaches Service
 *
 * In-memory data store for coaching and mentoring operations.
 */

import { Injectable, Logger } from '@nestjs/common';
import { Client, Session, ProgressLog } from './coaches.types';
import { v4 as uuid } from 'uuid';

@Injectable()
export class CoachesService {
    private readonly logger = new Logger(CoachesService.name);
    private clients: Client[] = [];
    private sessions: Session[] = [];
    private progressLogs: ProgressLog[] = [];

    // ── Clients ──────────────────────────────────────────────────────────────

    async addClient(data: Partial<Client>): Promise<Client> {
        const client: Client = {
            _id: uuid(),
            name: data.name || 'Unknown',
            email: data.email || '',
            phone: data.phone,
            program: data.program || 'individual',
            status: 'active',
            goals: data.goals,
            notes: data.notes,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.clients.push(client);
        this.logger.log(`Client added: ${client.name} (${client._id})`);
        return client;
    }

    async updateClient(id: string, data: Partial<Client>): Promise<Client | null> {
        const idx = this.clients.findIndex((c) => c._id === id);
        if (idx === -1) return null;
        this.clients[idx] = { ...this.clients[idx], ...data, updatedAt: new Date() };
        return this.clients[idx];
    }

    async getClients(filters: { search?: string; program?: string; limit?: number }): Promise<{ data: Client[]; total: number }> {
        let result = [...this.clients];
        if (filters.search) {
            const s = filters.search.toLowerCase();
            result = result.filter((c) => c.name.toLowerCase().includes(s) || c.email.toLowerCase().includes(s));
        }
        if (filters.program && filters.program !== 'all') {
            result = result.filter((c) => c.program === filters.program);
        }
        const total = result.length;
        return { data: result.slice(0, filters.limit || 20), total };
    }

    async getClientById(id: string): Promise<Client | null> {
        return this.clients.find((c) => c._id === id) || null;
    }

    // ── Sessions ─────────────────────────────────────────────────────────────

    async createSession(data: Partial<Session>): Promise<Session> {
        const session: Session = {
            _id: uuid(),
            clientId: data.clientId || '',
            date: data.date || '',
            time: data.time,
            duration: data.duration || 60,
            sessionType: data.sessionType || 'one_on_one',
            agenda: data.agenda,
            status: 'scheduled',
            createdAt: new Date(),
        };
        this.sessions.push(session);
        return session;
    }

    // ── Progress Logs ────────────────────────────────────────────────────────

    async logProgress(data: Partial<ProgressLog>): Promise<ProgressLog> {
        const log: ProgressLog = {
            _id: uuid(),
            clientId: data.clientId || '',
            milestone: data.milestone || '',
            rating: data.rating || 5,
            notes: data.notes,
            createdAt: new Date(),
        };
        this.progressLogs.push(log);
        return log;
    }
}
