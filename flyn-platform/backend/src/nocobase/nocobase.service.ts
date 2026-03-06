/**
 * NocoBase Service — Shared Module
 * ---------------------------------
 * Generic HTTP client for the NocoBase REST API.
 * Shared across HR, Church, Coaches, and Freelancer modules
 * so each module gets its own dedicated NocoBase collection (table)
 * instead of in-memory storage.
 *
 * Collections used:
 *   HR          → flyn_hr_employees, flyn_hr_leave_requests, flyn_hr_attendance_logs
 *   Church      → flyn_church_members, flyn_church_donations, flyn_church_events
 *   Coaches     → flyn_coaches_clients, flyn_coaches_sessions, flyn_coaches_progress_logs
 *   Freelancer  → flyn_freelancer_projects, flyn_freelancer_time_entries, flyn_freelancer_invoices
 */

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

export interface NcListOptions {
    page?: number;
    pageSize?: number;
    filter?: Record<string, unknown>;
    sort?: string;
}

export interface NcListResult<T = unknown> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
}

@Injectable()
export class NocoBaseService implements OnModuleInit {
    private readonly logger = new Logger(NocoBaseService.name);
    private token: string | null = null;

    private get baseUrl(): string {
        return process.env.NOCOBASE_URL || 'http://localhost:13000';
    }
    private get adminEmail(): string {
        return process.env.NOCOBASE_ADMIN_EMAIL || 'admin@nocobase.com';
    }
    private get adminPassword(): string {
        return process.env.NOCOBASE_ADMIN_PASSWORD || 'admin123';
    }

    get isConnected(): boolean {
        return this.token !== null;
    }

    async onModuleInit() {
        try {
            await this.authenticate();
            this.logger.log(`NocoBaseService connected to ${this.baseUrl}`);
            await this.setupCollections();
        } catch (err) {
            this.logger.warn(
                `NocoBaseService: cannot reach NocoBase (${(err as Error).message}). Modules will operate in demo/fallback mode.`,
            );
        }
    }

    // ──────────────────────── Collection Auto-Setup ───────────────────────────

    /**
     * Creates all 12 FLYN collections (with their fields) in NocoBase on startup.
     * Idempotent — silently skips collections / fields that already exist.
     */
    async setupCollections(): Promise<void> {
        const schema: Record<string, Array<{ name: string; type: string; title: string }>> = {
            flyn_hr_employees: [
                { name: 'name',        type: 'string',  title: 'Name' },
                { name: 'email',       type: 'string',  title: 'Email' },
                { name: 'phone',       type: 'string',  title: 'Phone' },
                { name: 'department',  type: 'string',  title: 'Department' },
                { name: 'position',    type: 'string',  title: 'Position' },
                { name: 'start_date',  type: 'string',  title: 'Start Date' },
                { name: 'status',      type: 'string',  title: 'Status' },
                { name: 'notes',       type: 'text',    title: 'Notes' },
            ],
            flyn_hr_leave_requests: [
                { name: 'employeeId',  type: 'string',  title: 'Employee ID' },
                { name: 'leave_type',  type: 'string',  title: 'Leave Type' },
                { name: 'start_date',  type: 'string',  title: 'Start Date' },
                { name: 'end_date',    type: 'string',  title: 'End Date' },
                { name: 'status',      type: 'string',  title: 'Status' },
                { name: 'reason',      type: 'text',    title: 'Reason' },
            ],
            flyn_hr_attendance_logs: [
                { name: 'employeeId',    type: 'string',  title: 'Employee ID' },
                { name: 'date',          type: 'string',  title: 'Date' },
                { name: 'check_in',      type: 'string',  title: 'Check In' },
                { name: 'check_out',     type: 'string',  title: 'Check Out' },
                { name: 'hours_worked',  type: 'float',   title: 'Hours Worked' },
                { name: 'status',        type: 'string',  title: 'Status' },
                { name: 'notes',         type: 'text',    title: 'Notes' },
            ],
            flyn_church_members: [
                { name: 'name',             type: 'string',  title: 'Name' },
                { name: 'email',            type: 'string',  title: 'Email' },
                { name: 'phone',            type: 'string',  title: 'Phone' },
                { name: 'membership_type',  type: 'string',  title: 'Membership Type' },
                { name: 'join_date',        type: 'string',  title: 'Join Date' },
                { name: 'status',           type: 'string',  title: 'Status' },
                { name: 'notes',            type: 'text',    title: 'Notes' },
            ],
            flyn_church_donations: [
                { name: 'memberId',   type: 'string',  title: 'Member ID' },
                { name: 'amount',     type: 'float',   title: 'Amount' },
                { name: 'date',       type: 'string',  title: 'Date' },
                { name: 'category',   type: 'string',  title: 'Category' },
                { name: 'notes',      type: 'text',    title: 'Notes' },
                { name: 'status',     type: 'string',  title: 'Status' },
            ],
            flyn_church_events: [
                { name: 'title',       type: 'string',  title: 'Title' },
                { name: 'date',        type: 'string',  title: 'Date' },
                { name: 'time',        type: 'string',  title: 'Time' },
                { name: 'location',    type: 'string',  title: 'Location' },
                { name: 'event_type',  type: 'string',  title: 'Event Type' },
                { name: 'description', type: 'text',    title: 'Description' },
                { name: 'status',      type: 'string',  title: 'Status' },
            ],
            flyn_coaches_clients: [
                { name: 'name',     type: 'string',  title: 'Name' },
                { name: 'email',    type: 'string',  title: 'Email' },
                { name: 'phone',    type: 'string',  title: 'Phone' },
                { name: 'program',  type: 'string',  title: 'Program' },
                { name: 'goals',    type: 'text',    title: 'Goals' },
                { name: 'status',   type: 'string',  title: 'Status' },
                { name: 'notes',    type: 'text',    title: 'Notes' },
            ],
            flyn_coaches_sessions: [
                { name: 'clientId',     type: 'string',   title: 'Client ID' },
                { name: 'date',         type: 'string',   title: 'Date' },
                { name: 'time',         type: 'string',   title: 'Time' },
                { name: 'duration',     type: 'integer',  title: 'Duration (min)' },
                { name: 'session_type', type: 'string',   title: 'Session Type' },
                { name: 'agenda',       type: 'text',     title: 'Agenda' },
                { name: 'status',       type: 'string',   title: 'Status' },
                { name: 'notes',        type: 'text',     title: 'Notes' },
            ],
            flyn_coaches_progress_logs: [
                { name: 'clientId',   type: 'string',  title: 'Client ID' },
                { name: 'date',       type: 'string',  title: 'Date' },
                { name: 'milestone',  type: 'string',  title: 'Milestone' },
                { name: 'progress',   type: 'text',    title: 'Progress' },
                { name: 'notes',      type: 'text',    title: 'Notes' },
                { name: 'status',     type: 'string',  title: 'Status' },
            ],
            flyn_freelancer_projects: [
                { name: 'title',        type: 'string',  title: 'Title' },
                { name: 'client_name',  type: 'string',  title: 'Client Name' },
                { name: 'client_email', type: 'string',  title: 'Client Email' },
                { name: 'budget',       type: 'string',  title: 'Budget' },
                { name: 'deadline',     type: 'string',  title: 'Deadline' },
                { name: 'status',       type: 'string',  title: 'Status' },
                { name: 'description',  type: 'text',    title: 'Description' },
            ],
            flyn_freelancer_time_entries: [
                { name: 'projectId',    type: 'string',   title: 'Project ID' },
                { name: 'date',         type: 'string',   title: 'Date' },
                { name: 'hours',        type: 'float',    title: 'Hours' },
                { name: 'description',  type: 'text',     title: 'Description' },
                { name: 'billable',     type: 'boolean',  title: 'Billable' },
                { name: 'status',       type: 'string',   title: 'Status' },
            ],
            flyn_freelancer_invoices: [
                { name: 'projectId',    type: 'string',  title: 'Project ID' },
                { name: 'amount',       type: 'string',  title: 'Amount' },
                { name: 'due_date',     type: 'string',  title: 'Due Date' },
                { name: 'description',  type: 'text',    title: 'Description' },
                { name: 'status',       type: 'string',  title: 'Status' },
                { name: 'paid_date',    type: 'string',  title: 'Paid Date' },
            ],
        };

        for (const [collectionName, fields] of Object.entries(schema)) {
            // Create collection — ignore if already exists
            await this.request('/api/collections:create', 'POST', {
                name: collectionName,
                title: collectionName.replace(/_/g, ' ').replace(/flyn /i, '').trim(),
            }).catch(() => null);

            // Create each field — ignore if already exists
            for (const field of fields) {
                await this.request(`/api/collections/${collectionName}/fields:create`, 'POST', {
                    name: field.name,
                    type: field.type,
                    interface: field.type === 'text' ? 'textarea' : 'input',
                    uiSchema: { title: field.title, 'x-component': field.type === 'text' ? 'Input.TextArea' : 'Input' },
                }).catch(() => null);
            }
            this.logger.log(`NocoBase: collection "${collectionName}" ready`);
        }
    }

    // ───────────────────────────────── Auth ─────────────────────────────────

    async authenticate(): Promise<void> {
        const res = await this.request('/api/auth:signIn', 'POST', {
            account: this.adminEmail,
            password: this.adminPassword,
        }, false);
        if (!res?.data?.token) throw new Error('NocoBase auth failed — no token returned');
        this.token = res.data.token;
    }

    // ─────────────────────────────── HTTP Core ───────────────────────────────

    async request(path: string, method = 'GET', body?: unknown, useAuth = true): Promise<any> {
        if (useAuth && !this.token) {
            try { await this.authenticate(); } catch (e) {
                this.logger.warn('Lazy auth failed');
                throw e;
            }
        }

        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (useAuth && this.token) headers['Authorization'] = `Bearer ${this.token}`;

        const url = `${this.baseUrl}${path}`;
        try {
            const res = await fetch(url, {
                method,
                headers,
                body: body ? JSON.stringify(body) : undefined,
            });

            if (res.status === 401 && useAuth) {
                await this.authenticate();
                headers['Authorization'] = `Bearer ${this.token}`;
                const retry = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
                if (!retry.ok) {
                    const text = await retry.text();
                    this.logger.warn(`NocoBase ${method} ${path} → ${retry.status}: ${text.slice(0, 200)}`);
                    return null;
                }
                return retry.json();
            }

            // Guard: if the response is not ok (4xx/5xx) return null instead of
            // trying to json()-parse error pages like "Not found".
            if (!res.ok) {
                const text = await res.text();
                this.logger.warn(`NocoBase ${method} ${path} → ${res.status}: ${text.slice(0, 200)}`);
                return null;
            }

            return res.json();
        } catch (error) {
            this.logger.error(`NocoBase request failed: ${method} ${path}`, (error as Error).message);
            throw error;
        }
    }

    // ──────────────────────────── CRUD Helpers ────────────────────────────────

    /** List records from a collection.
     *  Returns null when not connected OR when the collection doesn't exist (404),
     *  so callers can fall back to in-memory storage.
     *  Returns { data: [], total: 0 } only for a genuinely empty-but-existing collection.
     */
    async list<T = unknown>(collection: string, opts: NcListOptions = {}): Promise<NcListResult<T> | null> {
        if (!this.isConnected) return null;

        const params = new URLSearchParams();
        params.set('page', String(opts.page ?? 1));
        params.set('pageSize', String(opts.pageSize ?? 100));
        if (opts.filter && Object.keys(opts.filter).length > 0) {
            params.set('filter', JSON.stringify(opts.filter));
        }
        if (opts.sort) params.set('sort', opts.sort);
        else params.set('sort', '-id');

        try {
            const result = await this.request(`/api/${collection}:list?${params.toString()}`);
            if (result === null) return null; // collection not found or request error → caller uses in-memory
            const data = result?.data ?? [];
            const total = result?.meta?.count ?? data.length;
            return { data, total, page: opts.page ?? 1, pageSize: opts.pageSize ?? 100 };
        } catch {
            return null;
        }
    }

    /** Get a single record by primary key */
    async get<T = unknown>(collection: string, id: string | number): Promise<T | null> {
        if (!this.isConnected) return null;
        try {
            const result = await this.request(`/api/${collection}:get?filterByTk=${id}`);
            return result?.data ?? null;
        } catch {
            return null;
        }
    }

    /** Create a record */
    async create<T = unknown>(collection: string, data: Record<string, unknown>): Promise<T | null> {
        if (!this.isConnected) return null;
        try {
            const result = await this.request(`/api/${collection}:create`, 'POST', data);
            return result?.data ?? result ?? null;
        } catch {
            return null;
        }
    }

    /** Update a record by primary key */
    async update<T = unknown>(collection: string, id: string | number, data: Record<string, unknown>): Promise<T | null> {
        try {
            const result = await this.request(`/api/${collection}:update?filterByTk=${id}`, 'POST', data);
            return result?.data ?? null;
        } catch {
            return null;
        }
    }

    /** Destroy a record by primary key */
    async destroy(collection: string, id: string | number): Promise<boolean> {
        try {
            await this.request(`/api/${collection}:destroy?filterByTk=${id}`, 'POST');
            return true;
        } catch {
            return false;
        }
    }
}
