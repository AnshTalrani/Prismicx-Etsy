/**
 * Church Module — Frontend Service
 * Talks to the NestJS backend which stores data in NocoBase.
 */

const envBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
const BASE = `${envBaseUrl?.trim() ? envBaseUrl.trim().replace(/\/$/, '') : 'https://pjpmzvu7wn.us-east-1.awsapprunner.com/api'}/church`;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ChurchMember {
  id: string;
  name: string;
  status: string;
  discipleshipStage?: string;
  ministryTier?: string;
  lastAttendance?: string;
  givingCapacity?: string;
  attendanceRate?: string | number;
}

export interface ChurchStats {
  totalMembers: number;
  activeMembers: number;
  totalDonations: number;
  donationCount: number;
  upcomingEvents: number;
  membershipBreakdown: Array<{ type: string; count: number }>;
}

// ── API calls ─────────────────────────────────────────────────────────────────

export const churchService = {
  getMembers: async (params?: { search?: string; membershipType?: string; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.membershipType) query.set('membershipType', params.membershipType);
    if (params?.limit) query.set('limit', String(params.limit));
    const res = await fetch(`${BASE}/members?${query.toString()}`);
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json) ? json : (json.data ?? []);
  },

  addMember: async (data: Partial<ChurchMember>) => {
    const res = await fetch(`${BASE}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  updateMember: async (id: string, data: Partial<ChurchMember>) => {
    const res = await fetch(`${BASE}/members/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getStats: async (): Promise<ChurchStats> => {
    const res = await fetch(`${BASE}/stats`);
    if (!res.ok) return { totalMembers: 0, activeMembers: 0, totalDonations: 0, donationCount: 0, upcomingEvents: 0, membershipBreakdown: [] };
    return res.json();
  },

  getDonations: async (memberId?: string) => {
    const query = memberId ? `?memberId=${memberId}` : '';
    const res = await fetch(`${BASE}/donations${query}`);
    if (!res.ok) return [];
    return res.json();
  },

  deleteMember: async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`${BASE}/members/${id}`, { method: 'DELETE' });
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
