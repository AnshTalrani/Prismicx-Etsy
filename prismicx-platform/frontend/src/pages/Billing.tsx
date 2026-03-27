import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronRight, CreditCard } from "lucide-react";
import { useTranslation } from "react-i18next";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { billingService, type BillingPlan, type PaymentRecord, type SubscriptionRecord } from "@/services/billing";

const Billing = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState<BillingPlan[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);
  const [isLoadingPayments, setIsLoadingPayments] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscription, setSubscription] = useState<SubscriptionRecord | null>(null);

  const usagePercent = 0;
  const contactsUsed = 0;
  const { t } = useTranslation();
  const { toast } = useToast();

  const visiblePlans = useMemo(() => {
    return plans.filter((p) => p.isActive);
  }, [plans]);

  useEffect(() => {
    const load = async () => {
      setIsLoadingPlans(true);
      try {
        const list = await billingService.listPlans();
        setPlans(list || []);
        if (list?.length && !selectedPlanId) {
          setSelectedPlanId(list[0].id);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load plans";
        toast({ title: "Unable to load plans", description: msg, variant: "destructive" });
        setPlans([]);
      } finally {
        setIsLoadingPlans(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPayments = async () => {
    setIsLoadingPayments(true);
    try {
      const list = await billingService.listPayments();
      setPayments(list || []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load payments";
      toast({ title: "Unable to load payments", description: msg, variant: "destructive" });
      setPayments([]);
    } finally {
      setIsLoadingPayments(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadPayments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleUpgrade = async () => {
    if (!user) {
      toast({ variant: "destructive", title: "Not signed in", description: "Please log in to manage billing." });
      return;
    }

    const plan = visiblePlans.find((p) => p.id === selectedPlanId);
    if (!plan) {
      toast({ variant: "destructive", title: "Plan not found", description: "Please select a plan to continue." });
      return;
    }

    setIsSubscribing(true);
    try {
      const countryCode = "US";
      const res = await billingService.subscribe({
        tenantId: user.organizationId || user.id,
        planId: plan.id,
        countryCode,
        email: user.email,
      });
      setSubscription(res);
      toast({ title: "Subscription updated", description: `Your subscription status is now ${res.status}.` });
      await loadPayments();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to subscribe";
      toast({ variant: "destructive", title: "Upgrade failed", description: msg });
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleViewAllInvoices = async () => {
    await loadPayments();
    toast({ title: "Payments refreshed", description: "Showing latest payment records." });
  };

  const handleEditPayment = async () => {
    if (!user) return;
    setIsSubscribing(true);
    try {
      // In a real implementation, this would redirect to a Stripe Customer Portal
      // or open a modal to update payment methods. 
      // For now, we'll trigger a checkout session that allows payment method updates.
      // Use a small positive amount (e.g. $1.00) because gateways/validators often reject 0.
      const res = await billingService.createCheckout({
        tenantId: user.organizationId || user.id,
        amount: 100, // $1.00 (in smallest unit)
        currency: "usd",
        countryCode: "US",
        description: "Payment Method Verification",
        customerEmail: user.email || "",
        successUrl: window.location.href,
        cancelUrl: window.location.href,
      });
      
      if (res.paymentUrl) {
        window.location.href = res.paymentUrl;
      } else {
        toast({ title: "Payment method", description: "Redirecting to billing portal..." });
      }
    } catch (err) {
      toast({ 
        variant: "destructive", 
        title: "Error", 
        description: err instanceof Error ? err.message : "Failed to open billing portal" 
      });
    } finally {
      setIsSubscribing(false);
    }
  };

  const formatMoney = (amount: number, currency: string) => {
    const val = amount / 100;
    try {
      return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(val);
    } catch {
      return `${val.toFixed(2)} ${currency}`;
    }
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                    {(visiblePlans.length ? visiblePlans : plans).map((plan) => (
                      <button
                        key={plan.id}
                        onClick={() => setSelectedPlanId(plan.id)}
                        disabled={isLoadingPlans}
                        className={`min-w-0 p-3 rounded-xl border-2 transition-all text-center ${selectedPlanId === plan.id
                            ? "border-primary bg-gradient-to-r from-primary to-primary/80 text-primary-foreground"
                            : "border-border hover:border-primary/50"
                          }`}
                      >
                        <div className={`text-sm font-medium truncate ${selectedPlanId === plan.id ? "text-primary-foreground" : "text-foreground"}`}>
                          {plan.name || "Plan"}
                        </div>
                        <div className={`text-xs mt-1 ${selectedPlanId === plan.id ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                          {plan.interval}
                        </div>
                        <div className={`text-lg font-bold mt-1 ${selectedPlanId === plan.id ? "text-primary-foreground" : "text-foreground"}`}>
                          {plan.pricing?.[0]
                            ? formatMoney(plan.pricing[0].amount, plan.pricing[0].currency)
                            : "—"}
                          <span className="text-xs font-normal">{t("billing.perMonth")}</span>
                        </div>
                      </button>
                    ))}
                  </div>

                  <Button 
                    className="w-full prismicx-button-gradient" 
                    onClick={handleUpgrade} 
                    disabled={isSubscribing || isLoadingPlans || !selectedPlanId}
                  >
                    {isSubscribing ? "Processing..." : t("billing.upgradePlan")}
                  </Button>

                  {subscription ? (
                    <div className="text-xs text-muted-foreground mt-3">
                      <div>Subscription: {subscription.status}</div>
                    </div>
                  ) : null}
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
                      {isLoadingPayments ? (
                        <tr className="border-t">
                          <td className="py-3 text-sm text-muted-foreground" colSpan={3}>
                            Loading...
                          </td>
                        </tr>
                      ) : payments.length === 0 ? (
                        <tr className="border-t">
                          <td className="py-3 text-sm text-muted-foreground" colSpan={3}>
                            No payments found.
                          </td>
                        </tr>
                      ) : (
                        payments.slice(0, 5).map((p) => (
                          <tr key={p.id} className="border-t">
                            <td className="py-3 text-sm font-medium">{p.id}</td>
                            <td className="py-3 text-sm text-muted-foreground">
                              {new Date(p.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-3 text-right">
                              <Badge
                                variant={p.status === "successful" ? "outline" : p.status === "pending" ? "secondary" : "destructive"}
                                className={p.status === "successful" ? "bg-emerald-50 text-emerald-600 border-emerald-200" : ""}
                              >
                                {p.status}
                              </Badge>
                            </td>
                          </tr>
                        ))
                      )}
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
