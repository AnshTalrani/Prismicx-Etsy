/**
 * HR Types
 */

export interface Employee {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    department: string;
    position?: string;
    status: 'active' | 'on_leave' | 'terminated';
    startDate?: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface LeaveRequest {
    _id: string;
    employeeId: string;
    leaveType: 'vacation' | 'sick' | 'personal' | 'maternity';
    startDate: string;
    endDate: string;
    reason?: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: Date;
}

export interface AttendanceLog {
    _id: string;
    employeeId: string;
    type: 'check_in' | 'check_out';
    timestamp: Date;
    notes?: string;
}
