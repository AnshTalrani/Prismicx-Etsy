/**
 * Church Module — Frontend Service
 * Talks to the NestJS backend which stores data in NocoBase.
 */

const BASE = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'}/church`;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ChurchMember {
  id: string;
  name: string;
  status: string;
  discipleshipStage?: string;
  ministryTier?: string;
  lastAttendance?: string;
  givingCapacity?: string;
  email?: string;
  phone?: string;
  membershipType?: string;
}

export interface ChurchDonation {
  id: string;
  memberId?: string;
  memberName?: string;
  amount: number;
  date: string;
  type: string;
}

export interface ChurchEvent {
  id: string;
  name: string;
  date: string;
  eventType?: string;
  attendeeCount?: number;
}

export interface ChurchStats {
  totalMembers: number;
  activeMembers: number;
  totalDonations: number;
  donationCount: number;
  upcomingEvents: number;
  membershipBreakdown: { type: string; count: number }[];
}

// ── API calls ─────────────────────────────────────────────────────────────────

const getMembers = async (params?: { search?: string; membershipType?: string; limit?: number }): Promise<ChurchMember[]> => {
  const qs = new URLSearchParams();
  if (params?.search) qs.set('search', params.search);
  if (params?.membershipType) qs.set('membershipType', params.membershipType);
  if (params?.limit) qs.set('limit', String(params.limit));
  const res = await fetch(`${BASE}/members?${qs}`);
  if (!res.ok) return [];
  const json = await res.json();
  return Array.isArray(json) ? json : (json.data ?? []);
};

const getStats = async (): Promise<ChurchStats> => {
  const res = await fetch(`${BASE}/stats`);
  if (!res.ok) return { totalMembers: 0, activeMembers: 0, totalDonations: 0, donationCount: 0, upcomingEvents: 0, membershipBreakdown: [] };
  return res.json();
};

const getDonations = async (memberId?: string): Promise<ChurchDonation[]> => {
  const qs = memberId ? `?memberId=${memberId}` : '';
  const res = await fetch(`${BASE}/donations${qs}`);
  if (!res.ok) return [];
  const json = await res.json();
  return Array.isArray(json) ? json : (json.data ?? []);
};

export const churchService = { getMembers, getStats, getDonations };
