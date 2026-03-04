/**
 * HR Service
 *
 * In-memory data store for HR operations.
 * In production this would be backed by NocoBase or a dedicated DB.
 */

import { Injectable, Logger } from '@nestjs/common';
import { Employee, LeaveRequest, AttendanceLog } from './hr.types';
import { v4 as uuid } from 'uuid';

@Injectable()
export class HRService {
    private readonly logger = new Logger(HRService.name);
    private employees: Employee[] = [];
    private leaveRequests: LeaveRequest[] = [];
    private attendanceLogs: AttendanceLog[] = [];

    // ── Employees ────────────────────────────────────────────────────────────

    async createEmployee(data: Partial<Employee>): Promise<Employee> {
        const employee: Employee = {
            _id: uuid(),
            name: data.name || 'Unknown',
            email: data.email || '',
            phone: data.phone,
            department: data.department || 'general',
            position: data.position,
            status: 'active',
            startDate: data.startDate,
            notes: data.notes,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.employees.push(employee);
        this.logger.log(`Employee created: ${employee.name} (${employee._id})`);
        return employee;
    }

    async updateEmployee(id: string, data: Partial<Employee>): Promise<Employee | null> {
        const idx = this.employees.findIndex((e) => e._id === id);
        if (idx === -1) return null;
        this.employees[idx] = { ...this.employees[idx], ...data, updatedAt: new Date() };
        return this.employees[idx];
    }

    async getEmployees(filters: { search?: string; department?: string; limit?: number }): Promise<{ data: Employee[]; total: number }> {
        let result = [...this.employees];
        if (filters.search) {
            const s = filters.search.toLowerCase();
            result = result.filter((e) => e.name.toLowerCase().includes(s) || e.email.toLowerCase().includes(s));
        }
        if (filters.department && filters.department !== 'all') {
            result = result.filter((e) => e.department === filters.department);
        }
        const total = result.length;
        return { data: result.slice(0, filters.limit || 20), total };
    }

    async getEmployeeById(id: string): Promise<Employee | null> {
        return this.employees.find((e) => e._id === id) || null;
    }

    // ── Leave Requests ───────────────────────────────────────────────────────

    async createLeaveRequest(data: Partial<LeaveRequest>): Promise<LeaveRequest> {
        const lr: LeaveRequest = {
            _id: uuid(),
            employeeId: data.employeeId || '',
            leaveType: data.leaveType || 'vacation',
            startDate: data.startDate || '',
            endDate: data.endDate || '',
            reason: data.reason,
            status: 'pending',
            createdAt: new Date(),
        };
        this.leaveRequests.push(lr);
        return lr;
    }

    // ── Attendance ────────────────────────────────────────────────────────────

    async logAttendance(data: Partial<AttendanceLog>): Promise<AttendanceLog> {
        const log: AttendanceLog = {
            _id: uuid(),
            employeeId: data.employeeId || '',
            type: data.type || 'check_in',
            timestamp: new Date(),
            notes: data.notes,
        };
        this.attendanceLogs.push(log);
        return log;
    }
}
