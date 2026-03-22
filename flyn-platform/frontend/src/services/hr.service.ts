/**
 * HR Module — Frontend Service
 * Talks to the NestJS backend which stores data in NocoBase.
 */

const envBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
const BASE = `${envBaseUrl?.trim() ? envBaseUrl.trim().replace(/\/$/, '') : 'https://pjpmzvu7wn.us-east-1.awsapprunner.com/api'}/hr`;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface HREmployee {
  id: string;
  name: string;
  department: string;
  status: string;
  role: string;
  email?: string;
}

export interface HRStats {
  totalEmployees: number;
  activeEmployees: number;
  onLeave: number;
  pendingLeaveRequests: number;
  attendanceLogs: number;
  departmentBreakdown: Array<{ department: string; count: number }>;
}

// ── API calls ─────────────────────────────────────────────────────────────────

export const hrService = {
  getEmployees: async (params?: { search?: string; department?: string; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.department) query.set('department', params.department);
    if (params?.limit) query.set('limit', String(params.limit));
    const res = await fetch(`${BASE}/employees?${query.toString()}`);
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json) ? json : (json.data ?? []);
  },

  createEmployee: async (data: Partial<HREmployee>) => {
    const res = await fetch(`${BASE}/employees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  updateEmployee: async (id: string, data: Partial<HREmployee>) => {
    const res = await fetch(`${BASE}/employees/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getStats: async (): Promise<HRStats> => {
    const res = await fetch(`${BASE}/stats`);
    if (!res.ok) return { totalEmployees: 0, activeEmployees: 0, onLeave: 0, pendingLeaveRequests: 0, attendanceLogs: 0, departmentBreakdown: [] };
    return res.json();
  },

  getLeaveRequests: async (employeeId?: string) => {
    const query = employeeId ? `?employeeId=${employeeId}` : '';
    const res = await fetch(`${BASE}/leave-requests${query}`);
    if (!res.ok) return [];
    return res.json();
  },

  deleteEmployee: async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`${BASE}/employees/${id}`, { method: 'DELETE' });
      if (!res.ok) return false;
      const json = await res.json();
      return json.success !== false;
    } catch {
      return false;
    }
  },

  getAnalytics: async (range = '30d') => {
    try {
      const res = await fetch(`${BASE}/analytics?range=${range}`);
      if (!res.ok) return null;
      return res.json();
    } catch {
      return null;
    }
  },

  getInsights: async () => {
    try {
      const res = await fetch(`${BASE}/insights`);
      if (!res.ok) return null;
      return res.json();
    } catch {
      return null;
    }
  },
};
