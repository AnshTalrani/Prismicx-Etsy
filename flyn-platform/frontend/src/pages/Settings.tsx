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
    { icon: User, titleKey: "settings.profile", descKey: "settings.profileDesc", href: null },
    { icon: Users, titleKey: "settings.teamManagement", descKey: "settings.teamManagementDesc", href: "/settings/team" },
    { icon: Bell, titleKey: "settings.notifications", descKey: "settings.notificationsDesc", href: null },
    { icon: Shield, titleKey: "settings.security", descKey: "settings.securityDesc", href: null },
    { icon: Palette, titleKey: "settings.appearance", descKey: "settings.appearanceDesc", href: null },
    { icon: Globe, titleKey: "settings.integrations", descKey: "settings.integrationsDesc", href: "/settings/channels" },
    { icon: CreditCard, titleKey: "settings.billing", descKey: "settings.billingDesc", href: "/settings/billing" },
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
          {settingsSections.map((section, index) => {
            const Icon = section.icon;
            return (
              <motion.div
                key={section.titleKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
              >
                <Card
                  className="flyn-card border-0 cursor-pointer"
                  onClick={() => section.href && navigate(section.href)}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 rounded-xl bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{t(section.titleKey)}</h3>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          {t(section.descKey)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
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
