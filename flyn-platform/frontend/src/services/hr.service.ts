/**
 * HR Module — Frontend Service
 * Talks to the NestJS backend which stores data in NocoBase.
 */

const BASE = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'}/hr`;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface HREmployee {
  id: string;
  name: string;
  department: string;
  status: string;
  role: string;
  email?: string;
  phone?: string;
}

export interface HRLeaveRequest {
  id: string;
  employeeId: string;
  type: string;
  startDate: string;
  endDate: string;
  status: string;
}

export interface HRAttendance {
  id: string;
  employeeId: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: string;
}

export interface HRStats {
  totalEmployees: number;
  activeEmployees: number;
  onLeave: number;
  pendingLeaveRequests: number;
  departmentBreakdown: { department: string; count: number }[];
}

// ── API calls ─────────────────────────────────────────────────────────────────

const getEmployees = async (params?: { search?: string; department?: string; limit?: number }): Promise<HREmployee[]> => {
  const qs = new URLSearchParams();
  if (params?.search) qs.set('search', params.search);
  if (params?.department) qs.set('department', params.department);
  if (params?.limit) qs.set('limit', String(params.limit));
  const res = await fetch(`${BASE}/employees?${qs}`);
  if (!res.ok) return [];
  // Backend returns { data, total } or array
  const json = await res.json();
  return Array.isArray(json) ? json : (json.data ?? []);
};

const getStats = async (): Promise<HRStats> => {
  const res = await fetch(`${BASE}/stats`);
  if (!res.ok) return { totalEmployees: 0, activeEmployees: 0, onLeave: 0, pendingLeaveRequests: 0, departmentBreakdown: [] };
  return res.json();
};

const getLeaveRequests = async (employeeId?: string): Promise<HRLeaveRequest[]> => {
  const qs = employeeId ? `?employeeId=${employeeId}` : '';
  const res = await fetch(`${BASE}/leave-requests${qs}`);
  if (!res.ok) return [];
  const json = await res.json();
  return Array.isArray(json) ? json : (json.data ?? []);
};

export const hrService = { getEmployees, getStats, getLeaveRequests };
