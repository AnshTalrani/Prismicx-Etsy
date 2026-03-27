/**
 * HR Service — NocoBase Backend
 *
 * Persistent storage via the shared NocoBaseService.
 *
 * Collections:
 *   prismicx_hr_employees       — Employee records
 *   prismicx_hr_leave_requests  — Leave request records
 *   prismicx_hr_attendance_logs — Attendance check-in/out logs
 */

import { Injectable, Logger } from '@nestjs/common';
import { Employee, LeaveRequest, AttendanceLog } from './hr.types';
import { NocoBaseService } from '../nocobase/nocobase.service';

const COL_EMPLOYEES   = 'prismicx_hr_employees';
const COL_LEAVES      = 'prismicx_hr_leave_requests';
const COL_ATTENDANCE  = 'prismicx_hr_attendance_logs';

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

    // ── Seed Demo Data ────────────────────────────────────────────────────────

    async seedDemoData(): Promise<{ employees: number; leaveRequests: number; attendanceLogs: number }> {
        // Check if data already exists
        const existing = await this.getEmployees({ limit: 1 });
        if (existing.total > 0) {
            this.logger.log('HR data already seeded, skipping.');
            return { employees: 0, leaveRequests: 0, attendanceLogs: 0 };
        }

        this.logger.log('Seeding HR demo data...');

        const employees: Array<Partial<Employee> & { seedId: string }> = [
            {
                seedId: 'emp_001',
                name: 'Alice Johnson',
                email: 'alice.johnson@prismicx.io',
                phone: '+1-555-1001',
                department: 'engineering',
                position: 'Senior Software Engineer',
                status: 'active',
                startDate: '2023-03-15',
                notes: 'Team lead for the platform squad. Full-stack expertise.',
            },
            {
                seedId: 'emp_002',
                name: 'Bob Martinez',
                email: 'bob.martinez@prismicx.io',
                phone: '+1-555-1002',
                department: 'sales',
                position: 'Sales Manager',
                status: 'active',
                startDate: '2022-08-01',
                notes: 'Manages enterprise accounts across APAC region.',
            },
            {
                seedId: 'emp_003',
                name: 'Charlotte Lee',
                email: 'charlotte.lee@prismicx.io',
                phone: '+1-555-1003',
                department: 'marketing',
                position: 'Content Strategist',
                status: 'active',
                startDate: '2024-01-10',
                notes: 'Leads brand voice and content calendar.',
            },
            {
                seedId: 'emp_004',
                name: 'David Chen',
                email: 'david.chen@prismicx.io',
                phone: '+1-555-1004',
                department: 'engineering',
                position: 'DevOps Engineer',
                status: 'active',
                startDate: '2023-06-20',
                notes: 'AWS infrastructure and CI/CD pipelines.',
            },
            {
                seedId: 'emp_005',
                name: 'Eva Thompson',
                email: 'eva.thompson@prismicx.io',
                phone: '+1-555-1005',
                department: 'hr',
                position: 'HR Director',
                status: 'active',
                startDate: '2021-11-01',
                notes: 'Oversees all people operations and culture initiatives.',
            },
            {
                seedId: 'emp_006',
                name: 'Frank Okafor',
                email: 'frank.okafor@prismicx.io',
                phone: '+1-555-1006',
                department: 'finance',
                position: 'Financial Analyst',
                status: 'active',
                startDate: '2024-04-15',
                notes: 'Budget forecasting and quarterly reports.',
            },
            {
                seedId: 'emp_007',
                name: 'Grace Park',
                email: 'grace.park@prismicx.io',
                phone: '+1-555-1007',
                department: 'engineering',
                position: 'Frontend Developer',
                status: 'on_leave',
                startDate: '2023-09-01',
                notes: 'React/TypeScript specialist. Currently on parental leave.',
            },
            {
                seedId: 'emp_008',
                name: 'Henry Williams',
                email: 'henry.williams@prismicx.io',
                phone: '+1-555-1008',
                department: 'operations',
                position: 'Operations Manager',
                status: 'active',
                startDate: '2022-02-14',
                notes: 'Manages vendor relationships and office logistics.',
            },
            {
                seedId: 'emp_009',
                name: 'Iris Nakamura',
                email: 'iris.nakamura@prismicx.io',
                phone: '+1-555-1009',
                department: 'sales',
                position: 'Account Executive',
                status: 'active',
                startDate: '2024-07-01',
                notes: 'Mid-market pipeline development.',
            },
            {
                seedId: 'emp_010',
                name: 'Jake Morrison',
                email: 'jake.morrison@prismicx.io',
                phone: '+1-555-1010',
                department: 'engineering',
                position: 'Backend Developer',
                status: 'terminated',
                startDate: '2022-05-10',
                notes: 'Left the company on 2025-12-31.',
            },
        ];

        const createdEmployees: Employee[] = [];

        for (const empData of employees) {
            const { seedId, ...data } = empData;
            if (!this.nc.isConnected) {
                // In-memory: use the stable seed ID directly
                const emp: Employee = {
                    _id: seedId,
                    name: data.name ?? 'Unknown',
                    email: data.email ?? '',
                    phone: data.phone,
                    department: data.department ?? 'general',
                    position: data.position,
                    status: (data.status as Employee['status']) ?? 'active',
                    startDate: data.startDate,
                    notes: data.notes,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };
                _employees.push(emp);
                createdEmployees.push(emp);
                this.logger.log(`[seed] Employee in memory: ${emp._id} — ${emp.name}`);
            } else {
                try {
                    const raw = await this.nc.create(COL_EMPLOYEES, {
                        ...data,
                        status: data.status ?? 'active',
                    });
                    if (raw) {
                        const emp = mapEmployee(raw);
                        createdEmployees.push(emp);
                        this.logger.log(`[seed] Employee in NocoBase: ${emp._id} — ${emp.name}`);
                    }
                } catch (err) {
                    this.logger.warn(`[seed] Failed to create employee ${seedId}: ${(err as Error).message}`);
                }
            }
        }

        // Seed some leave requests for existing employees
        const leaveData = [
            { employeeId: createdEmployees[0]?._id, leaveType: 'vacation' as const, startDate: '2026-04-01', endDate: '2026-04-05', reason: 'Spring break family trip' },
            { employeeId: createdEmployees[6]?._id, leaveType: 'maternity' as const, startDate: '2026-01-15', endDate: '2026-07-15', reason: 'Parental leave' },
            { employeeId: createdEmployees[2]?._id, leaveType: 'sick' as const, startDate: '2026-03-03', endDate: '2026-03-04', reason: 'Flu' },
            { employeeId: createdEmployees[4]?._id, leaveType: 'personal' as const, startDate: '2026-03-20', endDate: '2026-03-21', reason: 'Moving day' },
        ];

        let leaveCount = 0;
        for (const lr of leaveData) {
            if (!lr.employeeId) continue;
            try {
                await this.createLeaveRequest(lr);
                leaveCount++;
            } catch (err) {
                this.logger.warn(`[seed] Failed to create leave request: ${(err as Error).message}`);
            }
        }

        // Seed some attendance logs
        const attendanceData = [
            { employeeId: createdEmployees[0]?._id, type: 'check_in' as const, notes: 'Morning shift' },
            { employeeId: createdEmployees[1]?._id, type: 'check_in' as const, notes: 'Morning shift' },
            { employeeId: createdEmployees[3]?._id, type: 'check_in' as const, notes: 'Remote — AWS migration' },
            { employeeId: createdEmployees[4]?._id, type: 'check_in' as const, notes: 'Office' },
            { employeeId: createdEmployees[7]?._id, type: 'check_in' as const, notes: 'Vendor meeting' },
            { employeeId: createdEmployees[0]?._id, type: 'check_out' as const, notes: 'End of day' },
            { employeeId: createdEmployees[1]?._id, type: 'check_out' as const, notes: 'End of day' },
        ];

        let attendanceCount = 0;
        for (const al of attendanceData) {
            if (!al.employeeId) continue;
            try {
                await this.logAttendance(al);
                attendanceCount++;
            } catch (err) {
                this.logger.warn(`[seed] Failed to log attendance: ${(err as Error).message}`);
            }
        }

        this.logger.log(`HR seed complete: ${createdEmployees.length} employees, ${leaveCount} leave requests, ${attendanceCount} attendance logs`);
        return { employees: createdEmployees.length, leaveRequests: leaveCount, attendanceLogs: attendanceCount };
    }

    async deleteEmployee(id: string): Promise<boolean> {
        if (!this.nc.isConnected) {
            const idx = _employees.findIndex((e) => e._id === id);
            if (idx === -1) return false;
            _employees.splice(idx, 1);
            return true;
        }
        return this.nc.destroy(COL_EMPLOYEES, id);
    }
}
