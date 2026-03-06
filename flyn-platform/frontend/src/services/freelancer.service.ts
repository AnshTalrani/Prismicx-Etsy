/**
 * Freelancer Module — Frontend Service
 * Talks to the NestJS backend which stores data in NocoBase.
 */

const BASE = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'}/freelancer`;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface FreelancerProject {
  id: string;
  name: string;
  client?: string;
  clientName?: string;
  status: string;
  budget?: number | string;
  deadline?: string;
  description?: string;
}

export interface FreelancerInvoice {
  id: string;
  projectId: string;
  projectName?: string;
  amount: number;
  status: string;
  dueDate?: string;
}

export interface FreelancerStats {
  totalProjects: number;
  activeProjects: number;
  totalHoursLogged: number;
  totalRevenue: number;
  outstandingAmount: number;
  projectStatusBreakdown: { status: string; count: number }[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const formatBudget = (budget?: number | string): string => {
  if (!budget) return '—';
  const num = typeof budget === 'number' ? budget : parseFloat(String(budget));
  if (isNaN(num)) return String(budget);
  return `$${num.toLocaleString()}`;
};

// ── API calls ─────────────────────────────────────────────────────────────────

const getProjects = async (params?: { search?: string; status?: string; limit?: number }): Promise<FreelancerProject[]> => {
  const qs = new URLSearchParams();
  if (params?.search) qs.set('search', params.search);
  if (params?.status) qs.set('status', params.status);
  if (params?.limit) qs.set('limit', String(params.limit));
  const res = await fetch(`${BASE}/projects?${qs}`);
  if (!res.ok) return [];
  const json = await res.json();
  const raw: FreelancerProject[] = Array.isArray(json) ? json : (json.data ?? []);
  // Map to match the freelancers table columns: name, client, status, budget, deadline
  return raw.map((p) => ({
    ...p,
    client: p.clientName ?? p.client ?? '—',
    budget: formatBudget(p.budget as number | undefined),
    deadline: p.deadline ?? '—',
  }));
};

const getStats = async (): Promise<FreelancerStats> => {
  const res = await fetch(`${BASE}/stats`);
  if (!res.ok) return { totalProjects: 0, activeProjects: 0, totalHoursLogged: 0, totalRevenue: 0, outstandingAmount: 0, projectStatusBreakdown: [] };
  return res.json();
};

export const freelancerService = { getProjects, getStats };
