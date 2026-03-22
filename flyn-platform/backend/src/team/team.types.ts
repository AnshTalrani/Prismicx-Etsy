export type TeamRole = 'admin' | 'manager' | 'agent';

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
