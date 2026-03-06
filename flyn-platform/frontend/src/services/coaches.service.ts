/**
 * Coaches Module — Frontend Service
 * Talks to the NestJS backend which stores data in NocoBase.
 */

const BASE = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'}/coaches`;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface CoachClient {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  program?: string;
  status: string;
  progressRating?: number;
  enrolledAt?: string;
  // UI mapped fields
  healthStatus?: 'green' | 'amber' | 'red';
  activePrograms?: number;
  successProbability?: string;
  nextSession?: string;
}

export interface CoachSession {
  id: string;
  clientId: string;
  date: string;
  duration: number;
  notes?: string;
  status: string;
}

export interface CoachesStats {
  totalClients: number;
  activeClients: number;
  totalSessions: number;
  completedSessions: number;
  averageProgressRating: number;
  programBreakdown: { program: string; count: number }[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Derive health status colour from a 0-10 progress rating */
const toHealthStatus = (rating?: number): 'green' | 'amber' | 'red' => {
  if (!rating) return 'amber';
  if (rating >= 7) return 'green';
  if (rating >= 4) return 'amber';
  return 'red';
};

/** Derive a success probability string from a 0-10 rating */
const toSuccessProbability = (rating?: number): string => {
  if (!rating) return '—';
  return `${Math.round(rating * 10)}%`;
};

// ── API calls ─────────────────────────────────────────────────────────────────

const getClients = async (params?: { search?: string; program?: string; limit?: number }): Promise<CoachClient[]> => {
  const qs = new URLSearchParams();
  if (params?.search) qs.set('search', params.search);
  if (params?.program) qs.set('program', params.program);
  if (params?.limit) qs.set('limit', String(params.limit));
  const res = await fetch(`${BASE}/clients?${qs}`);
  if (!res.ok) return [];
  const json = await res.json();
  const raw: CoachClient[] = Array.isArray(json) ? json : (json.data ?? []);
  // Map to the columns expected by the Coaches dashboard table
  return raw.map((c) => ({
    ...c,
    healthStatus: toHealthStatus(c.progressRating),
    activePrograms: c.program ? 1 : 0,
    successProbability: toSuccessProbability(c.progressRating),
    nextSession: '—',
  }));
};

const getStats = async (): Promise<CoachesStats> => {
  const res = await fetch(`${BASE}/stats`);
  if (!res.ok) return { totalClients: 0, activeClients: 0, totalSessions: 0, completedSessions: 0, averageProgressRating: 0, programBreakdown: [] };
  return res.json();
};

export const coachesService = { getClients, getStats };
