/**
 * Church Service — NocoBase Backend
 *
 * Persistent storage via the shared NocoBaseService.
 *
 * Collections:
 *   prismicx_church_members   — Church member records
 *   prismicx_church_donations — Donation records
 *   prismicx_church_events    — Church event records
 */

import { Injectable, Logger } from '@nestjs/common';
import { Member, Donation, ChurchEvent } from './church.types';
import { NocoBaseService } from '../nocobase/nocobase.service';

const COL_MEMBERS = 'prismicx_church_members';
const COL_DONATIONS = 'prismicx_church_donations';
const COL_EVENTS = 'prismicx_church_events';

const _members: Member[] = [];
const _donations: Donation[] = [];
const _events: ChurchEvent[] = [];
function mkId() { return `mem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`; }

function mapMember(r: any): Member {
    return { _id: String(r.id ?? r._id ?? mkId()), name: r.name ?? '', email: r.email, phone: r.phone, familyId: r.familyId ?? r.family_id, membershipType: r.membershipType ?? r.membership_type ?? 'member', status: r.status ?? 'active', discipleshipStage: r.discipleshipStage ?? r.discipleship_stage, ministryTier: r.ministryTier ?? r.ministry_tier, lastAttendance: r.lastAttendance ?? r.last_attendance, givingCapacity: r.givingCapacity ?? r.giving_capacity, attendanceRate: r.attendanceRate ?? r.attendance_rate, notes: r.notes, createdAt: r.createdAt ? new Date(r.createdAt) : new Date(), updatedAt: r.updatedAt ? new Date(r.updatedAt) : new Date() };
}
function mapDonation(r: any): Donation {
    return { _id: String(r.id ?? r._id ?? mkId()), memberId: String(r.memberId ?? r.member_id ?? ''), amount: Number(r.amount ?? 0), donationType: r.donationType ?? r.donation_type ?? 'offering', notes: r.notes, createdAt: r.createdAt ? new Date(r.createdAt) : new Date() };
}
function mapEvent(r: any): ChurchEvent {
    return { _id: String(r.id ?? r._id ?? mkId()), title: r.title ?? '', date: r.date ?? '', time: r.time, location: r.location, eventType: r.eventType ?? r.event_type ?? 'service', description: r.description, createdAt: r.createdAt ? new Date(r.createdAt) : new Date() };
}

@Injectable()
export class ChurchService {
    private readonly logger = new Logger(ChurchService.name);

    constructor(private readonly nc: NocoBaseService) { }

    // -- Members -------------------------------------------------------------------

    async addMember(data: Partial<Member>): Promise<Member> {
        if (!this.nc.isConnected) {
            const m: Member = { _id: mkId(), name: data.name ?? 'Unknown', email: data.email, phone: data.phone, familyId: data.familyId, membershipType: data.membershipType ?? 'member', status: 'active', discipleshipStage: data.discipleshipStage, ministryTier: data.ministryTier, lastAttendance: data.lastAttendance, givingCapacity: data.givingCapacity, attendanceRate: data.attendanceRate, notes: data.notes, createdAt: new Date(), updatedAt: new Date() };
            _members.push(m); this.logger.warn(`[fallback] Member in memory: ${m.name}`); return m;
        }
        const raw = await this.nc.create(COL_MEMBERS, { name: data.name ?? 'Unknown', email: data.email ?? null, phone: data.phone ?? null, familyId: data.familyId ?? null, membershipType: data.membershipType ?? 'member', status: 'active', discipleship_stage: data.discipleshipStage ?? null, ministry_tier: data.ministryTier ?? null, last_attendance: data.lastAttendance ?? null, giving_capacity: data.givingCapacity ?? null, attendance_rate: data.attendanceRate ?? null, notes: data.notes ?? null });
        if (!raw) {
            const m: Member = { _id: mkId(), name: data.name ?? 'Unknown', email: data.email, phone: data.phone, familyId: data.familyId, membershipType: data.membershipType ?? 'member', status: 'active', discipleshipStage: data.discipleshipStage, ministryTier: data.ministryTier, lastAttendance: data.lastAttendance, givingCapacity: data.givingCapacity, attendanceRate: data.attendanceRate, notes: data.notes, createdAt: new Date(), updatedAt: new Date() };
            _members.push(m);
            this.logger.warn(`[fallback] Member in memory (NocoBase create failed): ${m.name}`);
            return m;
        }
        const member = mapMember(raw);
        this.logger.log(`Member added in NocoBase: ${member.name} (${member._id})`);
        return member;
    }

    async updateMember(id: string, data: Partial<Member>): Promise<Member | null> {
        if (!this.nc.isConnected) {
            const idx = _members.findIndex((m) => m._id === id);
            if (idx === -1) return null;
            _members[idx] = { ..._members[idx], ...data, updatedAt: new Date() };
            return _members[idx];
        }
        const ncData: any = { ...data, updatedAt: new Date().toISOString() };
        if (data.discipleshipStage !== undefined) { ncData.discipleship_stage = data.discipleshipStage; delete ncData.discipleshipStage; }
        if (data.ministryTier !== undefined) { ncData.ministry_tier = data.ministryTier; delete ncData.ministryTier; }
        if (data.lastAttendance !== undefined) { ncData.last_attendance = data.lastAttendance; delete ncData.lastAttendance; }
        if (data.givingCapacity !== undefined) { ncData.giving_capacity = data.givingCapacity; delete ncData.givingCapacity; }
        if (data.attendanceRate !== undefined) { ncData.attendance_rate = data.attendanceRate; delete ncData.attendanceRate; }
        const raw = await this.nc.update(COL_MEMBERS, id, ncData);
        return raw ? mapMember(raw) : null;
    }

    async getMembers(filters: { search?: string; membershipType?: string; limit?: number } = {}): Promise<{ data: Member[]; total: number }> {
        if (!this.nc.isConnected) {
            let result = [..._members];
            if (filters.search) { const s = filters.search.toLowerCase(); result = result.filter((m) => m.name.toLowerCase().includes(s) || (m.email || '').toLowerCase().includes(s)); }
            if (filters.membershipType && filters.membershipType !== 'all') result = result.filter((m) => m.membershipType === filters.membershipType);
            return { data: result.slice(0, filters.limit ?? 20), total: result.length };
        }
        const ncFilter: Record<string, unknown> = {};
        if (filters.membershipType && filters.membershipType !== 'all') ncFilter['membershipType'] = { $eq: filters.membershipType };
        const result = await this.nc.list<any>(COL_MEMBERS, { pageSize: filters.limit ?? 100, filter: ncFilter });
        if (!result) {
            let r = [..._members];
            if (filters.search) { const s = filters.search.toLowerCase(); r = r.filter((m) => m.name.toLowerCase().includes(s) || (m.email || '').toLowerCase().includes(s)); }
            if (filters.membershipType && filters.membershipType !== 'all') r = r.filter((m) => m.membershipType === filters.membershipType);
            return { data: r.slice(0, filters.limit ?? 20), total: r.length };
        }
        let data = result.data.map(mapMember);
        if (filters.search) { const s = filters.search.toLowerCase(); data = data.filter((m) => m.name.toLowerCase().includes(s) || (m.email || '').toLowerCase().includes(s)); }
        return { data, total: result.total };
    }

    async getMemberById(id: string): Promise<Member | null> {
        if (!this.nc.isConnected) return _members.find((m) => m._id === id) ?? null;
        const raw = await this.nc.get<any>(COL_MEMBERS, id);
        return raw ? mapMember(raw) : null;
    }

    // -- Donations -----------------------------------------------------------------

    async recordDonation(data: Partial<Donation>): Promise<Donation> {
        if (!this.nc.isConnected) {
            const d: Donation = { _id: mkId(), memberId: data.memberId ?? '', amount: data.amount ?? 0, donationType: data.donationType ?? 'offering', notes: data.notes, createdAt: new Date() };
            _donations.push(d); return d;
        }
        const raw = await this.nc.create(COL_DONATIONS, { memberId: data.memberId ?? '', amount: data.amount ?? 0, donationType: data.donationType ?? 'offering', notes: data.notes ?? null });
        if (!raw) {
            const d: Donation = { _id: mkId(), memberId: data.memberId ?? '', amount: data.amount ?? 0, donationType: data.donationType ?? 'offering', notes: data.notes, createdAt: new Date() };
            _donations.push(d);
            this.logger.warn(`[fallback] Donation in memory (NocoBase create failed)`);
            return d;
        }
        return mapDonation(raw);
    }

    async getDonations(memberId?: string): Promise<Donation[]> {
        if (!this.nc.isConnected) return memberId ? _donations.filter((d) => d.memberId === memberId) : _donations;
        const result = await this.nc.list<any>(COL_DONATIONS, { filter: memberId ? { memberId: { $eq: memberId } } : {}, pageSize: 100, sort: '-id' });
        if (!result) return memberId ? _donations.filter((d) => d.memberId === memberId) : [..._donations];
        return result.data.map(mapDonation);
    }

    // -- Events --------------------------------------------------------------------

    async createEvent(data: Partial<ChurchEvent>): Promise<ChurchEvent> {
        if (!this.nc.isConnected) {
            const ev: ChurchEvent = { _id: mkId(), title: data.title ?? 'Untitled Event', date: data.date ?? '', time: data.time, location: data.location, eventType: data.eventType ?? 'service', description: data.description, createdAt: new Date() };
            _events.push(ev); return ev;
        }
        const raw = await this.nc.create(COL_EVENTS, { title: data.title ?? 'Untitled Event', date: data.date ?? '', time: data.time ?? null, location: data.location ?? null, eventType: data.eventType ?? 'service', description: data.description ?? null });
        if (!raw) {
            const ev: ChurchEvent = { _id: mkId(), title: data.title ?? 'Untitled Event', date: data.date ?? '', time: data.time, location: data.location, eventType: data.eventType ?? 'service', description: data.description, createdAt: new Date() };
            _events.push(ev);
            this.logger.warn(`[fallback] ChurchEvent in memory (NocoBase create failed): ${ev.title}`);
            return ev;
        }
        const event = mapEvent(raw);
        this.logger.log(`Event created in NocoBase: ${event.title} (${event._id})`);
        return event;
    }

    async getEvents(filters: { eventType?: string; limit?: number } = {}): Promise<ChurchEvent[]> {
        if (!this.nc.isConnected) return filters.eventType ? _events.filter((e) => e.eventType === filters.eventType) : _events;
        const ncFilter: Record<string, unknown> = {};
        if (filters.eventType) ncFilter['eventType'] = { $eq: filters.eventType };
        const result = await this.nc.list<any>(COL_EVENTS, { filter: ncFilter, pageSize: filters.limit ?? 100, sort: '-id' });
        if (!result) return filters.eventType ? _events.filter((e) => e.eventType === filters.eventType) : [..._events];
        return result.data.map(mapEvent);
    }

    async deleteMember(id: string): Promise<boolean> {
        if (!this.nc.isConnected) {
            const idx = _members.findIndex((m) => m._id === id);
            if (idx === -1) return false;
            _members.splice(idx, 1);
            return true;
        }
        return this.nc.destroy(COL_MEMBERS, id);
    }

    async deleteEvent(id: string): Promise<boolean> {
        if (!this.nc.isConnected) {
            const idx = _events.findIndex((e) => e._id === id);
            if (idx === -1) return false;
            _events.splice(idx, 1);
            return true;
        }
        return this.nc.destroy(COL_EVENTS, id);
    }
}
