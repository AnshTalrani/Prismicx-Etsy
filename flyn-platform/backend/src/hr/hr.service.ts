/**
 * HR Service — NocoBase Backend
 *
 * Persistent storage via the shared NocoBaseService.
 *
 * Collections:
 *   flyn_hr_employees       — Employee records
 *   flyn_hr_leave_requests  — Leave request records
 *   flyn_hr_attendance_logs — Attendance check-in/out logs
 */

import { Injectable, Logger } from '@nestjs/common';
import { Employee, LeaveRequest, AttendanceLog } from './hr.types';
import { NocoBaseService } from '../nocobase/nocobase.service';

const COL_EMPLOYEES   = 'flyn_hr_employees';
const COL_LEAVES      = 'flyn_hr_leave_requests';
const COL_ATTENDANCE  = 'flyn_hr_attendance_logs';

// ── In-memory fallback (used when NocoBase is unavailable) ──────────────────
const _employees:  Employee[]      = [];
const _leaves:     LeaveRequest[]  = [];
const _attendance: AttendanceLog[] = [];
function mkId() { return `mem_${Date.now()}_${Math.random().toString(36).slice(2,7)}`; }

function mapEmployee(r: any): Employee {
    return {
        _id: String(r.id ?? r._id ?? mkId()),
        name: r.name ?? '',
        email: r.email ?? '',
        phone: r.phone,
        department: r.department ?? 'general',
        position: r.position,
        status: r.status ?? 'active',
        startDate: r.startDate ?? r.start_date,
        notes: r.notes,
        createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
        updatedAt: r.updatedAt ? new Date(r.updatedAt) : new Date(),
    };
}
function mapLeave(r: any): LeaveRequest {
    return {
        _id: String(r.id ?? r._id ?? mkId()),
        employeeId: String(r.employeeId ?? r.employee_id ?? ''),
        leaveType: r.leaveType ?? r.leave_type ?? 'vacation',
        startDate: r.startDate ?? r.start_date ?? '',
        endDate: r.endDate ?? r.end_date ?? '',
        reason: r.reason,
        status: r.status ?? 'pending',
        createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
    };
}
function mapAttendance(r: any): AttendanceLog {
    return {
        _id: String(r.id ?? r._id ?? mkId()),
        employeeId: String(r.employeeId ?? r.employee_id ?? ''),
        type: r.type ?? 'check_in',
        timestamp: r.timestamp ? new Date(r.timestamp) : new Date(),
        notes: r.notes,
    };
}

@Injectable()
export class HRService {
    private readonly logger = new Logger(HRService.name);

    constructor(private readonly nc: NocoBaseService) {}

    // ── Employees ────────────────────────────────────────────────────────────

    async createEmployee(data: Partial<Employee>): Promise<Employee> {
        if (!this.nc.isConnected) {
            const emp: Employee = { _id: mkId(), name: data.name ?? 'Unknown', email: data.email ?? '', phone: data.phone, department: data.department ?? 'general', position: data.position, status: 'active', startDate: data.startDate, notes: data.notes, createdAt: new Date(), updatedAt: new Date() };
            _employees.push(emp);
            this.logger.warn(`[fallback] Employee in memory: ${emp.name}`);
            return emp;
        }
        const raw = await this.nc.create(COL_EMPLOYEES, { name: data.name ?? 'Unknown', email: data.email ?? '', phone: data.phone ?? null, department: data.department ?? 'general', position: data.position ?? null, status: 'active', startDate: data.startDate ?? null, notes: data.notes ?? null });
        if (!raw) {
            const emp: Employee = { _id: mkId(), name: data.name ?? 'Unknown', email: data.email ?? '', phone: data.phone, department: data.department ?? 'general', position: data.position, status: 'active', startDate: data.startDate, notes: data.notes, createdAt: new Date(), updatedAt: new Date() };
            _employees.push(emp);
            this.logger.warn(`[fallback] Employee in memory (NocoBase create failed): ${emp.name}`);
            return emp;
        }
        const employee = mapEmployee(raw);
        this.logger.log(`Employee created in NocoBase: ${employee.name} (${employee._id})`);
        return employee;
    }

    async updateEmployee(id: string, data: Partial<Employee>): Promise<Employee | null> {
        if (!this.nc.isConnected) {
            const idx = _employees.findIndex((e) => e._id === id);
            if (idx === -1) return null;
            _employees[idx] = { ..._employees[idx], ...data, updatedAt: new Date() };
            return _employees[idx];
        }
        const raw = await this.nc.update(COL_EMPLOYEES, id, { ...data, updatedAt: new Date().toISOString() });
        return raw ? mapEmployee(raw) : null;
    }

    async getEmployees(filters: { search?: string; department?: string; limit?: number } = {}): Promise<{ data: Employee[]; total: number }> {
        if (!this.nc.isConnected) {
            let result = [..._employees];
            if (filters.search) { const s = filters.search.toLowerCase(); result = result.filter((e) => e.name.toLowerCase().includes(s) || e.email.toLowerCase().includes(s)); }
            if (filters.department && filters.department !== 'all') result = result.filter((e) => e.department === filters.department);
            return { data: result.slice(0, filters.limit ?? 20), total: result.length };
        }
        const ncFilter: Record<string, unknown> = {};
        if (filters.department && filters.department !== 'all') ncFilter['department'] = { $eq: filters.department };
        const result = await this.nc.list<any>(COL_EMPLOYEES, { pageSize: filters.limit ?? 100, filter: ncFilter });
        if (!result) {
            let r = [..._employees];
            if (filters.search) { const s = filters.search.toLowerCase(); r = r.filter((e) => e.name.toLowerCase().includes(s) || e.email.toLowerCase().includes(s)); }
            if (filters.department && filters.department !== 'all') r = r.filter((e) => e.department === filters.department);
            return { data: r.slice(0, filters.limit ?? 20), total: r.length };
        }
        let data = result.data.map(mapEmployee);
        if (filters.search) { const s = filters.search.toLowerCase(); data = data.filter((e) => e.name.toLowerCase().includes(s) || e.email.toLowerCase().includes(s)); }
        return { data, total: result.total };
    }

    async getEmployeeById(id: string): Promise<Employee | null> {
        if (!this.nc.isConnected) return _employees.find((e) => e._id === id) ?? null;
        const raw = await this.nc.get<any>(COL_EMPLOYEES, id);
        return raw ? mapEmployee(raw) : null;
    }

    // ── Leave Requests ───────────────────────────────────────────────────────

    async createLeaveRequest(data: Partial<LeaveRequest>): Promise<LeaveRequest> {
        if (!this.nc.isConnected) {
            const lr: LeaveRequest = { _id: mkId(), employeeId: data.employeeId ?? '', leaveType: data.leaveType ?? 'vacation', startDate: data.startDate ?? '', endDate: data.endDate ?? '', reason: data.reason, status: 'pending', createdAt: new Date() };
            _leaves.push(lr);
            return lr;
        }
        const raw = await this.nc.create(COL_LEAVES, { employeeId: data.employeeId ?? '', leaveType: data.leaveType ?? 'vacation', startDate: data.startDate ?? '', endDate: data.endDate ?? '', reason: data.reason ?? null, status: 'pending' });
        if (!raw) {
            const lr: LeaveRequest = { _id: mkId(), employeeId: data.employeeId ?? '', leaveType: data.leaveType ?? 'vacation', startDate: data.startDate ?? '', endDate: data.endDate ?? '', reason: data.reason, status: 'pending', createdAt: new Date() };
            _leaves.push(lr);
            this.logger.warn(`[fallback] LeaveRequest in memory (NocoBase create failed)`);
            return lr;
        }
        return mapLeave(raw);
    }

    async getLeaveRequests(filters: { employeeId?: string; status?: string } = {}): Promise<LeaveRequest[]> {
        if (!this.nc.isConnected) {
            let result = [..._leaves];
            if (filters.employeeId) result = result.filter((l) => l.employeeId === filters.employeeId);
            if (filters.status) result = result.filter((l) => l.status === filters.status);
            return result;
        }
        const ncFilter: Record<string, unknown> = {};
        if (filters.employeeId) ncFilter['employeeId'] = { $eq: filters.employeeId };
        if (filters.status) ncFilter['status'] = { $eq: filters.status };
        const result = await this.nc.list<any>(COL_LEAVES, { filter: ncFilter, pageSize: 100 });
        if (!result) {
            let r = [..._leaves];
            if (filters.employeeId) r = r.filter((l) => l.employeeId === filters.employeeId);
            if (filters.status) r = r.filter((l) => l.status === filters.status);
            return r;
        }
        return result.data.map(mapLeave);
    }

    // ── Attendance ────────────────────────────────────────────────────────────

    async logAttendance(data: Partial<AttendanceLog>): Promise<AttendanceLog> {
        if (!this.nc.isConnected) {
            const log: AttendanceLog = { _id: mkId(), employeeId: data.employeeId ?? '', type: data.type ?? 'check_in', timestamp: new Date(), notes: data.notes };
            _attendance.push(log);
            return log;
        }
        const raw = await this.nc.create(COL_ATTENDANCE, { employeeId: data.employeeId ?? '', type: data.type ?? 'check_in', timestamp: new Date().toISOString(), notes: data.notes ?? null });
        if (!raw) {
            const log: AttendanceLog = { _id: mkId(), employeeId: data.employeeId ?? '', type: data.type ?? 'check_in', timestamp: new Date(), notes: data.notes };
            _attendance.push(log);
            this.logger.warn(`[fallback] AttendanceLog in memory (NocoBase create failed)`);
            return log;
        }
        return mapAttendance(raw);
    }

    async getAttendanceLogs(employeeId?: string): Promise<AttendanceLog[]> {
        if (!this.nc.isConnected) return employeeId ? _attendance.filter((a) => a.employeeId === employeeId) : _attendance;
        const result = await this.nc.list<any>(COL_ATTENDANCE, { filter: employeeId ? { employeeId: { $eq: employeeId } } : {}, pageSize: 100, sort: '-id' });
        if (!result) return employeeId ? _attendance.filter((a) => a.employeeId === employeeId) : [..._attendance];
        return result.data.map(mapAttendance);
    }
}
