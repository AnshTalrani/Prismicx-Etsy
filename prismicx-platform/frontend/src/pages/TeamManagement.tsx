import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  UserPlus,
  Mail,
  Check,
  X,
  ChevronDown
} from "lucide-react";
import { useTranslation } from "react-i18next";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { teamService, type TeamMemberRecord, type TeamRole } from "@/services/team";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const getRoleBadgeVariant = (role: string) => {
  switch (role) {
    case "admin":
      return "default";
    case "manager":
      return "secondary";
    default:
      return "outline";
  }
};

const roleLabel = (role: TeamRole): string => {
  if (role === "admin") return "Admin";
  if (role === "manager") return "Manager";
  return "Agent";
};

const labelToRole = (value: string): TeamRole => {
  if (value === "Admin") return "admin";
  if (value === "Manager") return "manager";
  return "agent";
};

const TeamManagement = () => {
  const [members, setMembers] = useState<TeamMemberRecord[]>([]);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"Admin" | "Manager" | "Agent">("Agent");
  const [inviteTeam, setInviteTeam] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const { t } = useTranslation();
  const { toast } = useToast();

  const displayMembers = useMemo(() => members, [members]);

  const loadMembers = async () => {
    setIsLoading(true);
    try {
      const list = await teamService.listMembers();
      setMembers(list || []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load team";
      toast({ title: "Unable to load team", description: msg, variant: "destructive" });
      setMembers([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInvite = async () => {
    if (!inviteEmail || !inviteTeam) return;
    setIsInviting(true);
    try {
      const res = await teamService.inviteMember({
        email: inviteEmail,
        role: labelToRole(inviteRole),
        team: inviteTeam,
      });

      try {
        await navigator.clipboard.writeText(res.inviteLink);
      } catch {
        void 0;
      }

      toast({
        title: "Invitation ready",
        description: `Invite link copied to clipboard for ${res.member.email}.`,
      });

      setInviteDialogOpen(false);
      setInviteEmail("");
      setInviteRole("Agent");
      setInviteTeam("");
      await loadMembers();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to invite";
      toast({ title: "Invite failed", description: msg, variant: "destructive" });
    } finally {
      setIsInviting(false);
    }
  };

  const togglePermission = async (
    memberUid: string,
    permission: keyof TeamMemberRecord["permissions"],
  ) => {
    const member = members.find((m) => m.uid === memberUid);
    if (!member) return;
    const nextValue = !member.permissions[permission];
    try {
      const updated = await teamService.updateMember(memberUid, {
        permissions: { [permission]: nextValue },
      });
      setMembers((prev) => prev.map((m) => (m.uid === memberUid ? updated : m)));
      toast({
        title: "Permission updated",
        description: `${permission.replace(/([A-Z])/g, " $1").trim()} ${nextValue ? "granted" : "revoked"}.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update permission";
      toast({ title: "Update failed", description: msg, variant: "destructive" });
    }
  };

  const memberDisplayName = (member: TeamMemberRecord) => {
    const base = member.name?.trim() || member.email?.split("@")[0] || "User";
    return base;
  };

  const memberInitials = (member: TeamMemberRecord) => {
    const name = memberDisplayName(member);
    const parts = name.split(" ").filter(Boolean);
    const initials = parts.slice(0, 2).map((p) => p[0]).join("");
    return (initials || name[0] || "U").toUpperCase();
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-start justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {t("team.title")}<br />&amp; {t("team.permissions")}
            </h1>
          </div>

          <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
            <DialogTrigger asChild>
              <Button className="prismicx-button-gradient">
                <UserPlus className="h-4 w-4 mr-2" />
                {t("team.inviteUser")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("team.inviteTeamMember")}</DialogTitle>
                <DialogDescription>
                  {t("team.inviteDescription")}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="email">{t("team.emailAddress")}</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="colleague@company.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{t("team.role")}</Label>
                  <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as typeof inviteRole)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Admin">{t("team.admin")}</SelectItem>
                      <SelectItem value="Manager">{t("team.manager")}</SelectItem>
                      <SelectItem value="Agent">Agent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>{t("team.teamLabel")}</Label>
                  <Select value={inviteTeam} onValueChange={setInviteTeam}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("team.selectTeam")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Marketing">Marketing</SelectItem>
                      <SelectItem value="Product">Product</SelectItem>
                      <SelectItem value="Sales">Sales</SelectItem>
                      <SelectItem value="Support">Support</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleInvite}
                  className="w-full prismicx-button-gradient"
                  disabled={!inviteEmail || !inviteTeam || isInviting}
                >
                  {t("team.sendInvitation")}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </motion.div>

        {/* Team Members Table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">{t("team.teamMembers")}</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">{t("team.role")}</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">{t("team.teams")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr className="border-b last:border-0">
                        <td className="p-4 text-sm text-muted-foreground" colSpan={3}>Loading...</td>
                      </tr>
                    ) : displayMembers.length === 0 ? (
                      <tr className="border-b last:border-0">
                        <td className="p-4 text-sm text-muted-foreground" colSpan={3}>No team members yet.</td>
                      </tr>
                    ) : displayMembers.map((member) => (
                      <tr key={member.uid} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={undefined} alt={memberDisplayName(member)} />
                              <AvatarFallback>{memberInitials(member)}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <div className="font-medium truncate">{memberDisplayName(member)}</div>
                              <div className="text-xs text-muted-foreground truncate">{member.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge
                            variant={getRoleBadgeVariant(member.role)}
                            className={member.role === "admin" ? "bg-primary" : member.role === "manager" ? "bg-primary/80" : ""}
                          >
                            {roleLabel(member.role)}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline">{member.team || "—"}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Permissions Table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8"
        >
          <Card className="border">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">{t("team.permissions")}</th>
                      <th className="text-center p-4 text-sm font-medium text-muted-foreground">{t("team.accessCRM")}</th>
                      <th className="text-center p-4 text-sm font-medium text-muted-foreground">{t("team.manageUsers")}</th>
                      <th className="text-center p-4 text-sm font-medium text-muted-foreground">{t("team.editSettings")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(displayMembers.length ? displayMembers : members).slice(0, 5).map((member) => (
                      <tr key={member.uid} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="p-4">
                          <span className="font-medium">{memberDisplayName(member)}</span>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center">
                            <Checkbox
                              checked={member.permissions.accessCRM}
                              onCheckedChange={() => togglePermission(member.uid, "accessCRM")}
                              className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                            />
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center">
                            <Checkbox
                              checked={member.permissions.manageUsers}
                              onCheckedChange={() => togglePermission(member.uid, "manageUsers")}
                              className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                            />
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center">
                            <Checkbox
                              checked={member.permissions.editSettings}
                              onCheckedChange={() => togglePermission(member.uid, "editSettings")}
                              className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AppLayout>
  );
};

export default TeamManagement;
