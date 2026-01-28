import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useSalesAnalytics } from "@/contexts/SalesAnalyticsContext";
import {
  CreditCard,
  CheckCircle,
  XCircle,
  ExternalLink,
  Loader2,
  Shield,
  AlertTriangle,
  Zap,
  Database,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

export function StripeSettings() {
  const { stripeConnection, connectStripe, disconnectStripe, isLoading } = useSalesAnalytics();

  const handleConnect = async () => {
    await connectStripe();
    toast({
      title: "Stripe connected",
      description: "Your Stripe account has been connected successfully.",
    });
  };

  const handleDisconnect = async () => {
    await disconnectStripe();
    toast({
      title: "Stripe disconnected",
      description: "Your Stripe account has been disconnected.",
    });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Connection Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#635BFF]/10 flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-[#635BFF]" />
              </div>
              <div>
                <CardTitle>Stripe Integration</CardTitle>
                <CardDescription>Connect your Stripe account to accept payments</CardDescription>
              </div>
            </div>
            {stripeConnection.isConnected ? (
              <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                <CheckCircle className="w-3.5 h-3.5 mr-1" />
                Connected
              </Badge>
            ) : (
              <Badge variant="outline" className="border-border">
                <XCircle className="w-3.5 h-3.5 mr-1" />
                Not Connected
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {stripeConnection.isConnected ? (
            <>
              {/* Connected Account Info */}
              <div className="rounded-xl border border-border p-4 bg-muted/30">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Account Name</p>
                    <p className="font-medium">{stripeConnection.accountName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Account ID</p>
                    <p className="font-mono text-sm">{stripeConnection.accountId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Mode</p>
                    <Badge variant="outline" className={stripeConnection.liveMode ? "border-green-500/50 text-green-600" : "border-yellow-500/50 text-yellow-600"}>
                      {stripeConnection.liveMode ? "Live" : "Test Mode"}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Connected At</p>
                    <p className="text-sm">
                      {stripeConnection.connectedAt
                        ? new Date(stripeConnection.connectedAt).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3">
                <Button variant="outline" asChild>
                  <a href="https://dashboard.stripe.com" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open Stripe Dashboard
                  </a>
                </Button>
                <Button variant="ghost" className="text-destructive" onClick={handleDisconnect} disabled={isLoading}>
                  {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Disconnect
                </Button>
              </div>
            </>
          ) : (
            <>
              {/* Connection CTA */}
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-[#635BFF]/10 flex items-center justify-center mx-auto">
                  <CreditCard className="w-8 h-8 text-[#635BFF]" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Connect Your Stripe Account</h3>
                  <p className="text-muted-foreground text-sm max-w-md mx-auto mt-1">
                    Link your Stripe account to accept payments, manage subscriptions, and view real-time revenue data.
                  </p>
                </div>
                <Button
                  size="lg"
                  onClick={handleConnect}
                  disabled={isLoading}
                  className="bg-[#635BFF] hover:bg-[#5851ea] text-white"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <CreditCard className="w-4 h-4 mr-2" />
                  )}
                  Connect with Stripe
                </Button>
              </div>

              {/* Features */}
              <div className="grid gap-4 sm:grid-cols-3 pt-4 border-t border-border">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Instant Payments</p>
                    <p className="text-xs text-muted-foreground">Accept cards, Apple Pay, Google Pay</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Database className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Subscription Billing</p>
                    <p className="text-xs text-muted-foreground">Recurring plans with usage metering</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Shield className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">PCI Compliant</p>
                    <p className="text-xs text-muted-foreground">Enterprise-grade security</p>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Webhook Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Webhook Configuration</CardTitle>
          <CardDescription>
            Configure Stripe webhooks to sync payment events with your database
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-dashed border-border p-4 bg-muted/20">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Firebase Integration Required</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Webhook endpoint and Firebase Cloud Functions need to be configured in your backend code. 
                  The webhook URL will be: <code className="bg-muted px-1 py-0.5 rounded text-xs">/api/webhooks/stripe</code>
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label>payment_intent.succeeded</Label>
                <p className="text-xs text-muted-foreground">Track successful payments</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>customer.subscription.created</Label>
                <p className="text-xs text-muted-foreground">New subscription signups</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>customer.subscription.deleted</Label>
                <p className="text-xs text-muted-foreground">Subscription cancellations</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>invoice.payment_failed</Label>
                <p className="text-xs text-muted-foreground">Failed payment alerts</p>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
