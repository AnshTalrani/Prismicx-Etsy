import { API_BASE_URL } from "@/lib/api";
import { authedFetch } from "@/services/authApi";

export type TeamRole = "admin" | "manager" | "agent";

export type TeamMemberPermissions = {
  accessCRM: boolean;
  manageUsers: boolean;
  editSettings: boolean;
};

export type TeamMemberRecord = {
  uid: string;
  tenantId: string;
  email: string;
  name?: string;
  role: TeamRole;
  team?: string;
  permissions: TeamMemberPermissions;
  createdAt: number;
  updatedAt: number;
};

const base = `${API_BASE_URL}/team`;

async function parseError(resp: Response): Promise<string> {
  const text = await resp.text().catch(() => "");
  return text || resp.statusText;
}

export const teamService = {
  async listMembers(): Promise<TeamMemberRecord[]> {
    const resp = await authedFetch(`${base}/members`);
    if (!resp.ok) throw new Error(await parseError(resp));
    return resp.json();
  },

  async inviteMember(input: { email: string; role: TeamRole; team?: string }): Promise<{ member: TeamMemberRecord; inviteLink: string }> {
    const resp = await authedFetch(`${base}/invite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!resp.ok) throw new Error(await parseError(resp));
    return resp.json();
  },

  async updateMember(uid: string, input: { role?: TeamRole; team?: string | null; permissions?: Partial<TeamMemberPermissions> }): Promise<TeamMemberRecord> {
    const resp = await authedFetch(`${base}/members/${encodeURIComponent(uid)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!resp.ok) throw new Error(await parseError(resp));
    return resp.json();
  },

  async removeMember(uid: string): Promise<{ ok: true }> {
    const resp = await authedFetch(`${base}/members/${encodeURIComponent(uid)}`, {
      method: "DELETE",
    });
    if (!resp.ok) throw new Error(await parseError(resp));
    return resp.json();
  },
};
