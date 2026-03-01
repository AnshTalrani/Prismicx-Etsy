import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Settings as SettingsIcon, User, Bell, Shield, Palette, Globe, CreditCard, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
const Settings = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const settingsSections = [
    {
      icon: User,
      title: t("settings.profile"),
      description: "Personal information and preferences",
      href: null,
    },
    {
      icon: Users,
      title: t("settings.teamManagement"),
      description: "Manage your team members and roles",
      href: "/settings/team",
    },
    {
      icon: Bell,
      title: t("settings.notifications"),
      description: "Configure alerts and updates",
      href: null,
    },
    {
      icon: Shield,
      title: t("settings.security"),
      description: "Password and 2FA settings",
      href: null,
    },
    {
      icon: Palette,
      title: t("settings.appearance"),
      description: "Theme and display options",
      href: null,
    },
    {
      icon: Globe,
      title: t("settings.integrations"),
      description: "Connect and manage your messaging channels",
      href: "/settings/channels",
    },
    {
      icon: CreditCard,
      title: t("settings.billing"),
      description: "Plans and payment methods",
      href: "/settings/billing",
    },
  ];

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-foreground">{t("settings.title")}</h1>
          <p className="text-muted-foreground mt-1">
            {t("settings.subtitle")}
          </p>
        </motion.div>

        {/* Settings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settingsSections.map((section, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className="hover:bg-muted/50 transition-colors cursor-pointer border-border/50"
                onClick={() => section.href && navigate(section.href)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <section.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-medium">{section.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {section.description}
                      </p>
                    </div>
                  </div>
                  {section.href && (
                    <div className="text-muted-foreground">→</div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Quick Settings */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <h2 className="text-xl font-semibold mb-4">{t("settings.quickSettings")}</h2>
          <Card className="border">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-medium">{t("settings.emailNotifications")}</Label>
                  <p className="text-sm text-muted-foreground">{t("settings.emailNotificationsDesc")}</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-medium">{t("settings.desktopNotifications")}</Label>
                  <p className="text-sm text-muted-foreground">{t("settings.desktopNotificationsDesc")}</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-medium">{t("settings.aiSuggestions")}</Label>
                  <p className="text-sm text-muted-foreground">{t("settings.aiSuggestionsDesc")}</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AppLayout>
  );
};

export default Settings;
