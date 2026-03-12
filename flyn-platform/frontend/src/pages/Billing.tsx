import { useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronRight, CreditCard } from "lucide-react";
import { useTranslation } from "react-i18next";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Plan {
  id: string;
  name: string;
  tier: string;
  price: number;
  isSelected: boolean;
}

interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: "Paid" | "Unpaid";
}

const PLANS: Plan[] = [
  { id: "starter", name: "Starter", tier: "Startup", price: 30, isSelected: false },
  { id: "standard", name: "Standard", tier: "Medium", price: 30, isSelected: true },
  { id: "professional", name: "Professional", tier: "Premium", price: 60, isSelected: false },
];

const INVOICES: Invoice[] = [
  { id: "INV-0045", date: "Jun 21, 2023", amount: 30.00, status: "Paid" },
  { id: "INV-0044", date: "Jun 21, 2023", amount: 30.00, status: "Unpaid" },
  { id: "INV-0043", date: "Jun 21, 2023", amount: 30.00, status: "Paid" },
];

const INVOICES_RIGHT: Invoice[] = [
  { id: "INV-0045", date: "Mar 3, 2024", amount: 30.00, status: "Paid" },
  { id: "INV-0044", date: "Mar 3, 2024", amount: 0, status: "Unpaid" },
  { id: "INV-0043", date: "Mar 3, 2024", amount: 10.00, status: "Paid" },
];

const Billing = () => {
  const [selectedPlan, setSelectedPlan] = useState("standard");
  const usagePercent = 62;
  const contactsUsed = 10000;
  const { t } = useTranslation();
  const { toast } = useToast();

  const handleUpgrade = () => {
    const plan = PLANS.find(p => p.id === selectedPlan);
    toast({ title: "Upgrade requested", description: `You selected the ${plan?.name} plan ($${plan?.price}/mo). Payment integration coming soon.` });
  };

  const handleViewAllInvoices = () => {
    toast({ title: "Invoices", description: "Full invoice history will be available when billing is connected." });
  };

  const handleEditPayment = () => {
    toast({ title: "Payment method", description: "Payment method editing will be available once Stripe is connected." });
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-3xl font-bold text-foreground">{t("billing.title")}</h1>
        </motion.div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Subscription Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border">
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold mb-4">{t("billing.subscription")}</h2>

                  <div className="flex gap-3 mb-6">
                    {PLANS.map((plan) => (
                      <button
                        key={plan.id}
                        onClick={() => setSelectedPlan(plan.id)}
                        className={`flex-1 p-3 rounded-xl border-2 transition-all text-center ${selectedPlan === plan.id
                            ? "border-primary bg-gradient-to-r from-primary to-primary/80 text-primary-foreground"
                            : "border-border hover:border-primary/50"
                          }`}
                      >
                        <div className={`text-sm font-medium ${selectedPlan === plan.id ? "text-primary-foreground" : "text-foreground"}`}>
                          {plan.name}
                        </div>
                        <div className={`text-xs mt-1 ${selectedPlan === plan.id ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                          {plan.tier}
                        </div>
                        <div className={`text-lg font-bold mt-1 ${selectedPlan === plan.id ? "text-primary-foreground" : "text-foreground"}`}>
                          ${plan.price}<span className="text-xs font-normal">{t("billing.perMonth")}</span>
                        </div>
                      </button>
                    ))}
                  </div>

                  <Button className="w-full flyn-button-gradient" onClick={handleUpgrade}>
                    {t("billing.upgradePlan")}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Invoices Card (Left) */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">{t("billing.invoices")}</h2>
                    <button className="text-sm text-muted-foreground hover:text-foreground transition-colors" onClick={handleViewAllInvoices}>
                      {t("common.viewAll")}
                    </button>
                  </div>

                  <table className="w-full">
                    <thead>
                      <tr className="text-sm text-muted-foreground">
                        <th className="text-left pb-3 font-medium">{t("billing.invoiceId")}</th>
                        <th className="text-left pb-3 font-medium">{t("billing.date")}</th>
                        <th className="text-right pb-3 font-medium">{t("billing.status")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {INVOICES.map((invoice) => (
                        <tr key={invoice.id} className="border-t">
                          <td className="py-3 text-sm font-medium">{invoice.id}</td>
                          <td className="py-3 text-sm text-muted-foreground">{invoice.date}</td>
                          <td className="py-3 text-right">
                            <Badge
                              variant={invoice.status === "Paid" ? "outline" : "destructive"}
                              className={invoice.status === "Paid" ? "bg-emerald-50 text-emerald-600 border-emerald-200" : ""}
                            >
                              {invoice.status === "Paid" ? t("billing.paid") : t("billing.unpaid")}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Usage Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card className="border">
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold mb-4">{t("billing.usage")}</h2>

                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">
                      {contactsUsed.toLocaleString()} {t("billing.contacts")}
                    </span>
                    <span className="text-sm font-medium">{usagePercent}%</span>
                  </div>

                  <Progress value={usagePercent} className="h-2" />
                </CardContent>
              </Card>
            </motion.div>

            {/* Invoices Card (Right) */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <Card className="border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">{t("billing.invoices")}</h2>
                    <button className="text-sm text-primary hover:underline transition-colors" onClick={handleViewAllInvoices}>
                      {t("common.viewAll")}
                    </button>
                  </div>

                  <table className="w-full">
                    <thead>
                      <tr className="text-sm text-muted-foreground">
                        <th className="text-left pb-3 font-medium">{t("billing.invoiceId")}</th>
                        <th className="text-left pb-3 font-medium">{t("billing.date")}</th>
                        <th className="text-right pb-3 font-medium">{t("billing.amount")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {INVOICES_RIGHT.map((invoice) => (
                        <tr key={invoice.id} className="border-t">
                          <td className="py-3 text-sm font-medium">{invoice.id}</td>
                          <td className="py-3 text-sm text-muted-foreground">{invoice.date}</td>
                          <td className="py-3 text-right">
                            {invoice.status === "Unpaid" ? (
                              <span className="text-destructive text-sm font-medium">{t("billing.unpaid")}</span>
                            ) : (
                              <span className="text-sm font-medium">${invoice.amount.toFixed(2)}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </motion.div>

            {/* Payment Method Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">{t("billing.paymentMethod")}</h2>
                    <button className="text-sm text-primary hover:underline transition-colors" onClick={handleEditPayment}>
                      {t("common.edit")}
                    </button>
                  </div>

                  <button onClick={handleEditPayment} className="w-full flex items-center justify-between p-4 rounded-xl border hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl font-bold text-primary tracking-tight">VISA</div>
                      <span className="text-muted-foreground">•••• 5234</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Billing;
