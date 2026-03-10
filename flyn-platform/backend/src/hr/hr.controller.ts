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

        return {
            totalEmployees: total,
            activeEmployees: employees.filter((e) => e.status === 'active').length,
            onLeave: employees.filter((e) => e.status === 'on_leave').length,
            pendingLeaveRequests: leaveRequests.filter((l) => l.status === 'pending').length,
            attendanceLogs: attendance.length,
            departmentBreakdown: Object.entries(byDept).map(([department, count]) => ({ department, count })),
        };
    }
}
