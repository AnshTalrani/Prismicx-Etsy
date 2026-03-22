/**
 * HR Controller
 * -------------
 * REST endpoints to expose HR data (stored in NocoBase) to the frontend.
 *
 * GET  /api/hr/employees          — list employees
 * GET  /api/hr/employees/:id      — get employee by id
 * POST /api/hr/employees          — create employee
 * POST /api/hr/employees/:id      — update employee
 * GET  /api/hr/leave-requests     — list leave requests
 * POST /api/hr/leave-requests     — create leave request
 * GET  /api/hr/attendance         — list attendance logs
 * POST /api/hr/attendance         — log attendance
 * GET  /api/hr/stats              — dashboard statistics
 */

import {
    Controller, Get, Post, Delete, Param, Body, Query, HttpCode,
} from '@nestjs/common';
import { HRService } from './hr.service';

@Controller('hr')
export class HRController {
    constructor(private readonly hrService: HRService) {}

    // ── Employees ────────────────────────────────────────────────────────────

    @Get('employees')
    async listEmployees(
        @Query('search') search?: string,
        @Query('department') department?: string,
        @Query('limit') limit?: string,
    ) {
        return this.hrService.getEmployees({
            search,
            department,
            limit: limit ? parseInt(limit, 10) : 100,
        });
    }

    @Get('employees/:id')
    async getEmployee(@Param('id') id: string) {
        return this.hrService.getEmployeeById(id);
    }

    @Post('employees')
    async createEmployee(@Body() body: any) {
        return this.hrService.createEmployee(body);
    }

    @Post('employees/:id')
    async updateEmployee(@Param('id') id: string, @Body() body: any) {
        return this.hrService.updateEmployee(id, body);
    }

    // ── Leave Requests ───────────────────────────────────────────────────────

    @Get('leave-requests')
    async listLeaveRequests(
        @Query('employeeId') employeeId?: string,
        @Query('status') status?: string,
    ) {
        return this.hrService.getLeaveRequests({ employeeId, status });
    }

    @Post('leave-requests')
    async createLeaveRequest(@Body() body: any) {
        return this.hrService.createLeaveRequest(body);
    }

    // ── Attendance ────────────────────────────────────────────────────────────

    @Get('attendance')
    async listAttendance(@Query('employeeId') employeeId?: string) {
        return this.hrService.getAttendanceLogs(employeeId);
    }

    @Post('attendance')
    async logAttendance(@Body() body: any) {
        return this.hrService.logAttendance(body);
    }

    // ── Stats ────────────────────────────────────────────────────────────────

    // ── Seed ──────────────────────────────────────────────────────────────────

    @Delete('employees/:id')
    @HttpCode(200)
    async deleteEmployee(@Param('id') id: string) {
        return { success: await this.hrService.deleteEmployee(id) };
    }

    @Post('seed')
    async seedDemoData() {
        return this.hrService.seedDemoData();
    }

    @Get('stats')
    async getStats() {
        const { data: employees, total } = await this.hrService.getEmployees({ limit: 1000 });
        const leaveRequests = await this.hrService.getLeaveRequests();
        const attendance = await this.hrService.getAttendanceLogs();

        const byDept: Record<string, number> = {};
        for (const e of employees) {
            byDept[e.department] = (byDept[e.department] || 0) + 1;
        }

        const activeCount = employees.filter((e) => e.status === 'active').length;
        const checkIns = attendance.filter((a) => a.type === 'check_in').length;
        const attendanceRate = checkIns > 0
            ? `${Math.round((checkIns / attendance.length) * 100)}%`
            : '—';

        return {
            totalEmployees: total,
            activeEmployees: activeCount,
            onLeave: employees.filter((e) => e.status === 'on_leave').length,
            pendingLeaveRequests: leaveRequests.filter((l) => l.status === 'pending').length,
            attendanceLogs: attendance.length,
            checkIns,
            attendanceRate,
            departmentBreakdown: Object.entries(byDept).map(([department, count]) => ({ department, count })),
        };
    }

    // ── Analytics ─────────────────────────────────────────────────────────────

    @Get('analytics')
    async getAnalytics(@Query('range') _range: string = '30d') {
        const { data: employees } = await this.hrService.getEmployees({ limit: 10000 });
        const leaveRequests = await this.hrService.getLeaveRequests();

        // Chart 1: Department breakdown (donut)
        const deptCounts: Record<string, number> = {};
        for (const e of employees) {
            const d = e.department || 'Unassigned';
            deptCounts[d] = (deptCounts[d] || 0) + 1;
        }
        const deptChart = {
            id: 'departments',
            title: 'Employees by Department',
            type: 'donut' as const,
            data: Object.entries(deptCounts).length > 0
                ? Object.entries(deptCounts).map(([label, value]) => ({ label, value }))
                : [{ label: 'No employees', value: 0 }],
        };

        // Chart 2: Employee status breakdown (bar)
        const statusCounts: Record<string, number> = {};
        for (const e of employees) {
            const s = e.status || 'unknown';
            statusCounts[s] = (statusCounts[s] || 0) + 1;
        }
        const statusChart = {
            id: 'payroll',
            title: 'Employee Status',
            type: 'bar' as const,
            data: Object.entries(statusCounts).length > 0
                ? Object.entries(statusCounts).map(([label, value]) => ({
                    label: label.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
                    value,
                }))
                : [{ label: 'No data', value: 0 }],
        };

        // Chart 3: Leave requests by type (progress)
        const leaveTypeCounts: Record<string, number> = {};
        for (const l of leaveRequests) {
            const t = l.leaveType || 'Other';
            leaveTypeCounts[t] = (leaveTypeCounts[t] || 0) + 1;
        }
        const leaveChart = {
            id: 'attendance',
            title: 'Leave Requests by Type',
            type: 'progress' as const,
            data: Object.entries(leaveTypeCounts).length > 0
                ? Object.entries(leaveTypeCounts).map(([label, value]) => ({ label, value }))
                : [{ label: 'No leave requests', value: 0 }],
        };

        return { charts: [deptChart, statusChart, leaveChart] };
    }

    // ── Insights ──────────────────────────────────────────────────────────────

    @Get('insights')
    async getInsights() {
        const { data: employees, total } = await this.hrService.getEmployees({ limit: 10000 });
        const leaveRequests = await this.hrService.getLeaveRequests();
        const attendance = await this.hrService.getAttendanceLogs();

        const insights: Array<{
            id: string; title: string; description: string;
            type: string; priority?: string; actionLabel?: string;
        }> = [];

        // Pending leave requests
        const pendingLeave = leaveRequests.filter((l) => l.status === 'pending').length;
        if (pendingLeave > 0) {
            insights.push({
                id: 'pending-leave',
                title: `${pendingLeave} Leave Request${pendingLeave > 1 ? 's' : ''} Pending Approval`,
                description: `${pendingLeave} employee leave request${pendingLeave > 1 ? 's require' : ' requires'} your attention.`,
                type: 'warning',
                priority: pendingLeave > 3 ? 'high' : 'medium',
                actionLabel: 'Review Requests',
            });
        }

        // Employees on leave
        const onLeave = employees.filter((e) => e.status === 'on_leave').length;
        if (onLeave > 0) {
            insights.push({
                id: 'on-leave',
                title: `${onLeave} Employee${onLeave > 1 ? 's' : ''} Currently On Leave`,
                description: `Ensure coverage is arranged for ${onLeave > 1 ? 'these employees' : 'this employee'}.`,
                type: 'suggestion',
                priority: 'medium',
            });
        }

        // Department imbalance
        const deptCounts: Record<string, number> = {};
        for (const e of employees) {
            const d = e.department || 'Unassigned';
            deptCounts[d] = (deptCounts[d] || 0) + 1;
        }
        const deptValues = Object.values(deptCounts);
        if (deptValues.length > 1) {
            const maxDept = Math.max(...deptValues);
            const minDept = Math.min(...deptValues);
            if (maxDept > minDept * 3) {
                const heavyDept = Object.entries(deptCounts).find(([, v]) => v === maxDept)?.[0];
                insights.push({
                    id: 'dept-imbalance',
                    title: 'Department Size Imbalance Detected',
                    description: `${heavyDept} has ${maxDept} employees — significantly more than other departments. Consider rebalancing.`,
                    type: 'warning',
                    priority: 'low',
                });
            }
        }

        // Attendance insight
        if (attendance.length > 0) {
            const checkIns = attendance.filter((a) => a.type === 'check_in').length;
            insights.push({
                id: 'attendance',
                title: `${checkIns} Check-Ins Recorded`,
                description: `${attendance.length} attendance event${attendance.length !== 1 ? 's' : ''} logged across ${total} employee${total !== 1 ? 's' : ''}.`,
                type: 'trend',
            });
        }

        if (insights.length === 0) {
            insights.push({
                id: 'default',
                title: 'Add Employees to Get Started',
                description: 'Add HR records, log attendance, and manage leave requests to unlock insights.',
                type: 'suggestion',
            });
        }

        return { insights };
    }
}
