import { useState } from "react";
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

interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: "Admin" | "Manager" | "Member";
  team: string;
  permissions: {
    accessCRM: boolean;
    manageUsers: boolean;
    editSettings: boolean;
  };
}

const MOCK_TEAM_MEMBERS: TeamMember[] = [
  {
    id: "1",
    name: "Emily Mitchell",
    email: "emily@company.com",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    role: "Admin",
    team: "Marketing",
    permissions: { accessCRM: true, manageUsers: true, editSettings: true },
  },
  {
    id: "2",
    name: "David Chen",
    email: "david@company.com",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    role: "Manager",
    team: "Product",
    permissions: { accessCRM: true, manageUsers: true, editSettings: false },
  },
  {
    id: "3",
    name: "Sarah Brown",
    email: "sarah@company.com",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    role: "Member",
    team: "Marketing",
    permissions: { accessCRM: true, manageUsers: true, editSettings: false },
  },
  {
    id: "4",
    name: "James Wilson",
    email: "james@company.com",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
    role: "Member",
    team: "Support",
    permissions: { accessCRM: true, manageUsers: true, editSettings: false },
  },
  {
    id: "5",
    name: "Olivia Taylor",
    email: "olivia@company.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
    role: "Member",
    team: "Product",
    permissions: { accessCRM: true, manageUsers: true, editSettings: false },
  },
  {
    id: "6",
    name: "Michael Johnson",
    email: "michael@company.com",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    role: "Member",
    team: "Sales",
    permissions: { accessCRM: true, manageUsers: false, editSettings: false },
  },
];

const getRoleBadgeVariant = (role: string) => {
  switch (role) {
    case "Admin":
      return "default";
    case "Manager":
      return "secondary";
    default:
      return "outline";
  }
};

const TeamManagement = () => {
  const [members, setMembers] = useState<TeamMember[]>(MOCK_TEAM_MEMBERS);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"Admin" | "Manager" | "Member">("Member");
  const [inviteTeam, setInviteTeam] = useState("");
  const { t } = useTranslation();
  const { toast } = useToast();

  const handleInvite = () => {
    toast({
      title: "Invitation sent",
      description: `An invitation has been sent to ${inviteEmail} as ${inviteRole} in ${inviteTeam}.`,
    });
    setInviteDialogOpen(false);
    setInviteEmail("");
    setInviteRole("Member");
    setInviteTeam("");
  };

  const togglePermission = (memberId: string, permission: keyof TeamMember["permissions"]) => {
    setMembers(prev => prev.map(member => {
      if (member.id === memberId) {
        const newValue = !member.permissions[permission];
        toast({
          title: "Permission updated",
          description: `${permission.replace(/([A-Z])/g, ' $1').trim()} ${newValue ? 'granted to' : 'revoked from'} ${member.name}.`,
        });
        return {
          ...member,
          permissions: {
            ...member.permissions,
            [permission]: newValue,
          },
        };
      }
      return member;
    }));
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
              <Button className="flyn-button-gradient">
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
                      <SelectItem value="Member">{t("team.member")}</SelectItem>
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
                  className="w-full flyn-button-gradient"
                  disabled={!inviteEmail || !inviteTeam}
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
                    {members.map((member) => (
                      <tr key={member.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={member.avatar} alt={member.name} />
                              <AvatarFallback>{member.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{member.name}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge
                            variant={getRoleBadgeVariant(member.role)}
                            className={member.role === "Admin" ? "bg-primary" : member.role === "Manager" ? "bg-primary/80" : ""}
                          >
                            {member.role}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline">{member.team}</Badge>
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
                    {members.slice(0, 5).map((member) => (
                      <tr key={member.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="p-4">
                          <span className="font-medium">{member.name}</span>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center">
                            <Checkbox
                              checked={member.permissions.accessCRM}
                              onCheckedChange={() => togglePermission(member.id, "accessCRM")}
                              className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                            />
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center">
                            <Checkbox
                              checked={member.permissions.manageUsers}
                              onCheckedChange={() => togglePermission(member.id, "manageUsers")}
                              className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                            />
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center">
                            <Checkbox
                              checked={member.permissions.editSettings}
                              onCheckedChange={() => togglePermission(member.id, "editSettings")}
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
