import { API_BASE_URL } from "@/lib/api";
import { authedFetch } from "@/services/authApi";

export type Tenant = {
  id: string;
  name: string;
  domain?: string | null;
  createdAt?: number;
  updatedAt?: number;
  workspaceName?: string | null;
  timezone?: string | null;
  industry?: string | null;
  integrations?: string[] | null;
  aiAgents?: string[] | null;
};

const base = `${API_BASE_URL}/tenants`;

async function parseError(resp: Response): Promise<string> {
  const text = await resp.text().catch(() => "");
  return text || resp.statusText;
}

export const tenantsService = {
  async getMe(): Promise<Tenant> {
    const resp = await authedFetch(`${base}/me`);
    if (!resp.ok) throw new Error(await parseError(resp));
    return resp.json();
  },

  async patchMe(patch: Partial<Omit<Tenant, "id">>): Promise<Tenant> {
    const resp = await authedFetch(`${base}/me`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!resp.ok) throw new Error(await parseError(resp));
    return resp.json();
  },
};
