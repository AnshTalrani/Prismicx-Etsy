/**
 * Church Service
 *
 * In-memory data store for church management operations.
 */

import { Injectable, Logger } from '@nestjs/common';
import { Member, Donation, ChurchEvent } from './church.types';
import { v4 as uuid } from 'uuid';

@Injectable()
export class ChurchService {
    private readonly logger = new Logger(ChurchService.name);
    private members: Member[] = [];
    private donations: Donation[] = [];
    private events: ChurchEvent[] = [];

    // ── Members ──────────────────────────────────────────────────────────────

    async addMember(data: Partial<Member>): Promise<Member> {
        const member: Member = {
            _id: uuid(),
            name: data.name || 'Unknown',
            email: data.email,
            phone: data.phone,
            familyId: data.familyId,
            membershipType: data.membershipType || 'member',
            status: 'active',
            notes: data.notes,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.members.push(member);
        this.logger.log(`Member added: ${member.name} (${member._id})`);
        return member;
    }

    async updateMember(id: string, data: Partial<Member>): Promise<Member | null> {
        const idx = this.members.findIndex((m) => m._id === id);
        if (idx === -1) return null;
        this.members[idx] = { ...this.members[idx], ...data, updatedAt: new Date() };
        return this.members[idx];
    }

    async getMembers(filters: { search?: string; membershipType?: string; limit?: number }): Promise<{ data: Member[]; total: number }> {
        let result = [...this.members];
        if (filters.search) {
            const s = filters.search.toLowerCase();
            result = result.filter((m) => m.name.toLowerCase().includes(s) || (m.email || '').toLowerCase().includes(s));
        }
        if (filters.membershipType && filters.membershipType !== 'all') {
            result = result.filter((m) => m.membershipType === filters.membershipType);
        }
        const total = result.length;
        return { data: result.slice(0, filters.limit || 20), total };
    }

    async getMemberById(id: string): Promise<Member | null> {
        return this.members.find((m) => m._id === id) || null;
    }

    // ── Donations ────────────────────────────────────────────────────────────

    async recordDonation(data: Partial<Donation>): Promise<Donation> {
        const donation: Donation = {
            _id: uuid(),
            memberId: data.memberId || '',
            amount: data.amount || 0,
            donationType: data.donationType || 'offering',
            notes: data.notes,
            createdAt: new Date(),
        };
        this.donations.push(donation);
        return donation;
    }

    // ── Events ───────────────────────────────────────────────────────────────

    async createEvent(data: Partial<ChurchEvent>): Promise<ChurchEvent> {
        const event: ChurchEvent = {
            _id: uuid(),
            title: data.title || 'Untitled Event',
            date: data.date || '',
            time: data.time,
            location: data.location,
            eventType: data.eventType || 'service',
            description: data.description,
            createdAt: new Date(),
        };
        this.events.push(event);
        return event;
    }
}
