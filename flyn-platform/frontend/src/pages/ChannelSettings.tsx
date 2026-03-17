import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Inbox as InboxIcon, Loader2, CheckCircle, XCircle } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { toast } from "@/hooks/use-toast";
import type { Channel, ChannelType } from "@/types/inbox";
import { chatwootService } from "@/services/chatwoot";
import { integrationsService, type IntegrationKey, type IntegrationsStatusResponse } from "@/services/integrations";

type ConnectForm = {
  key: IntegrationKey;
  name: string;
  mode: "api_connector" | "native_chatwoot";
  callbackUrl: string;
};

const isConnectMode = (value: string): value is ConnectForm['mode'] => {
  return value === 'api_connector' || value === 'native_chatwoot';
};

const CHANNEL_TYPE_LABELS: Partial<Record<ChannelType, string>> = {
  whatsapp: "WhatsApp Business API",
  email: "Email",
  facebook: "Facebook Messenger",
  instagram: "Instagram Direct Messages",
  telegram: "Telegram",
  slack: "Slack",
  slack_connect: "Slack Connect",
  sms: "SMS",
  mms: "MMS",
  voice: "Voice Calls",
  web: "Web Chat",
  webchat: "Web Chat",
  teams: "Microsoft Teams",
  apple_business_chat: "Apple Business Chat",
  google_business_messages: "Google Business Messages",
  twitter: "Twitter / X Direct Messages",
  tiktok: "TikTok Direct Messages",
  linkedin: "LinkedIn Messaging",
};

const ChannelSettings = () => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [integrationStatus, setIntegrationStatus] = useState<IntegrationsStatusResponse>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<ConnectForm>({
    key: "whatsapp",
    name: "",
    mode: "api_connector",
    callbackUrl: "",
  });

  const canConnect = useMemo(() => {
    return (
      form.name.trim().length > 0 &&
      form.callbackUrl.trim().length > 0 &&
      !isConnecting
    );
  }, [form.name, form.callbackUrl, isConnecting]);

  const loadChannels = async () => {
    setIsLoading(true);
    try {
      const list = await chatwootService.getChannels();
      setChannels(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load channels";
      toast({ title: "Unable to load channels", description: msg, variant: "destructive" });
      setChannels([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnectInbox = async (inboxId: string) => {
    try {
      await chatwootService.deleteInbox(inboxId);
      toast({ title: "Disconnected", description: "Channel was removed from Chatwoot." });
      await Promise.all([loadChannels(), loadIntegrations()]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to disconnect";
      toast({ title: "Unable to disconnect", description: msg, variant: "destructive" });
    }
  };

  const loadIntegrations = async () => {
    try {
      const status = await integrationsService.getStatus();
      setIntegrationStatus(status || {});
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load integration status";
      toast({ title: "Unable to load integrations", description: msg, variant: "destructive" });
      setIntegrationStatus({});
    }
  };

  useEffect(() => {
    loadChannels();
    loadIntegrations();
  }, []);

  const openConnectDialog = (key: IntegrationKey) => {
    setForm({
      key,
      name: key === "api" ? "API Inbox" : key === "facebook" ? "Facebook Inbox" : "WhatsApp Inbox",
      mode: "api_connector",
      callbackUrl: "",
    });
    setDialogOpen(true);
  };

  const handleConnect = async () => {
    if (!canConnect) return;
    setIsConnecting(true);
    try {
      await integrationsService.connect({
        key: form.key,
        mode: form.mode,
        name: form.name.trim(),
        callbackUrl: form.callbackUrl.trim(),
      });
      toast({ title: "Connected", description: "Channel connector is now active." });
      setDialogOpen(false);
      await Promise.all([loadIntegrations(), loadChannels()]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to connect";
      toast({ title: "Unable to connect", description: msg, variant: "destructive" });
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async (key: IntegrationKey) => {
    try {
      await integrationsService.disconnect({ key });
      toast({ title: "Disconnected", description: "Integration was disconnected." });
      await loadIntegrations();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to disconnect";
      toast({ title: "Unable to disconnect", description: msg, variant: "destructive" });
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between mb-6"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <InboxIcon className="h-7 w-7 text-primary" />
              Channels
            </h1>
            <p className="text-muted-foreground mt-1">
              Connect messaging channels for your Unified Inbox
            </p>
          </div>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-3 mb-6">
          {([
            { key: "whatsapp" as const, title: "WhatsApp", desc: "Connect WhatsApp via your chatbot connector" },
            { key: "facebook" as const, title: "Facebook", desc: "Connect Facebook via your chatbot connector" },
            { key: "api" as const, title: "API", desc: "Generic connector (recommended for custom sources)" },
          ] as const).map((item) => {
            const st = integrationStatus[item.key];
            const isConnected = st?.status === "connected";
            return (
              <Card key={item.key} className="border">
                <CardHeader>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <CardDescription>{item.desc}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {isConnected ? (
                    <div className="space-y-3">
                      <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                        <CheckCircle className="w-3.5 h-3.5 mr-1" />
                        Connected
                      </Badge>
                      <div className="text-xs text-muted-foreground break-words">
                        <div>{st?.name}</div>
                        {st?.callbackUrl ? <div>{st.callbackUrl}</div> : null}
                      </div>
                      <Button variant="ghost" className="text-destructive" onClick={() => handleDisconnect(item.key)}>
                        Disconnect
                      </Button>
                    </div>
                  ) : (
                    <Button className="w-full" onClick={() => openConnectDialog(item.key)}>
                      Connect
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Connect {form.key}</DialogTitle>
              <DialogDescription>
                This uses the API-connector flow now. Native connection will be added in the next phase.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Connection Mode</Label>
                <Select
                  value={form.mode}
                  onValueChange={(v) => {
                    if (!isConnectMode(v)) return;
                    setForm((prev) => ({ ...prev, mode: v }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="api_connector">API Connector (recommended)</SelectItem>
                    <SelectItem value="native_chatwoot" disabled>
                      Native (coming soon)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Display Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Support WhatsApp"
                />
              </div>

              <div className="space-y-2">
                <Label>Callback URL (your chatbot/webhook)</Label>
                <Input
                  value={form.callbackUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, callbackUrl: e.target.value }))}
                  placeholder="https://your-bot.example.com/webhooks/chatwoot"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isConnecting}>
                Cancel
              </Button>
              <Button onClick={handleConnect} disabled={!canConnect}>
                {isConnecting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Connect
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Card className="border">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-lg">Connected Channels</CardTitle>
                <CardDescription>
                  These channels will appear inside Unified Inbox.
                </CardDescription>
              </div>
              <Button variant="outline" onClick={loadChannels} disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground py-8">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading channels...
              </div>
            ) : channels.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No channels connected yet. Add your first channel to start receiving messages.
              </div>
            ) : (
              <div className="space-y-3">
                {channels.map((ch) => (
                  <div key={ch.id} className="flex items-center justify-between rounded-xl border p-4">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{ch.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {CHANNEL_TYPE_LABELS[ch.type] || ch.type}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                        <CheckCircle className="w-3.5 h-3.5 mr-1" />
                        Connected
                      </Badge>
                      <Button variant="ghost" size="sm" onClick={() => handleDisconnectInbox(ch.id)}>
                        <XCircle className="h-4 w-4 mr-1" />
                        Disconnect
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default ChannelSettings;
