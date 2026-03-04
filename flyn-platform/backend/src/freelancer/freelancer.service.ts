/**
 * Freelancer Service
 *
 * In-memory data store for freelance business operations.
 */

import { Injectable, Logger } from '@nestjs/common';
import { Project, TimeEntry, Invoice } from './freelancer.types';
import { v4 as uuid } from 'uuid';

@Injectable()
export class FreelancerService {
    private readonly logger = new Logger(FreelancerService.name);
    private projects: Project[] = [];
    private timeEntries: TimeEntry[] = [];
    private invoices: Invoice[] = [];

    // ── Projects ─────────────────────────────────────────────────────────────

    async createProject(data: Partial<Project>): Promise<Project> {
        const project: Project = {
            _id: uuid(),
            title: data.title || 'Untitled Project',
            clientName: data.clientName || 'Unknown',
            clientEmail: data.clientEmail,
            budget: data.budget,
            deadline: data.deadline,
            status: data.status || 'active',
            description: data.description,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.projects.push(project);
        this.logger.log(`Project created: ${project.title} (${project._id})`);
        return project;
    }

    async updateProject(id: string, data: Partial<Project>): Promise<Project | null> {
        const idx = this.projects.findIndex((p) => p._id === id);
        if (idx === -1) return null;
        this.projects[idx] = { ...this.projects[idx], ...data, updatedAt: new Date() };
        return this.projects[idx];
    }

    async getProjects(filters: { search?: string; status?: string; limit?: number }): Promise<{ data: Project[]; total: number }> {
        let result = [...this.projects];
        if (filters.search) {
            const s = filters.search.toLowerCase();
            result = result.filter((p) => p.title.toLowerCase().includes(s) || p.clientName.toLowerCase().includes(s));
        }
        if (filters.status && filters.status !== 'all') {
            result = result.filter((p) => p.status === filters.status);
        }
        const total = result.length;
        return { data: result.slice(0, filters.limit || 20), total };
    }

    async getProjectById(id: string): Promise<Project | null> {
        return this.projects.find((p) => p._id === id) || null;
    }

    // ── Time Entries ─────────────────────────────────────────────────────────

    async logTime(data: Partial<TimeEntry>): Promise<TimeEntry> {
        const entry: TimeEntry = {
            _id: uuid(),
            projectId: data.projectId || '',
            hours: data.hours || 0,
            description: data.description || '',
            date: data.date || new Date().toISOString().slice(0, 10),
            billable: data.billable !== false,
            createdAt: new Date(),
        };
        this.timeEntries.push(entry);
        return entry;
    }

    // ── Invoices ─────────────────────────────────────────────────────────────

    async createInvoice(data: Partial<Invoice>): Promise<Invoice> {
        const invoice: Invoice = {
            _id: uuid(),
            projectId: data.projectId || '',
            amount: data.amount || 0,
            dueDate: data.dueDate || '',
            description: data.description,
            status: data.status || 'draft',
            createdAt: new Date(),
        };
        this.invoices.push(invoice);
        return invoice;
    }
}
