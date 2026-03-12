import { motion } from "framer-motion";
import { Bot, Plus, MessageSquare, Phone, Mail, Sparkles, Mic, PhoneOff, Loader2, Radio, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useState, useEffect, useRef } from "react";
import Vapi from "@vapi-ai/web";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useWebRTCCall } from "@/hooks/useWebRTCCall";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const agents = [
  {
    id: 1,
    name: "Olivia Fisher",
    role: "AI Marketing Agent",
    avatar: "OF",
    skills: ["Marketing Automation", "Lead Generation"],
    channels: ["Email", "WhatsApp"],
    status: "active",
  },
  {
    id: 2,
    name: "Albert Nguyen",
    role: "AI Sales Agent",
    avatar: "AN",
    skills: ["Sales Outreach", "Follow-ups"],
    channels: ["Voice", "SMS"],
    status: "active",
    assistantId: "mock-vapi-assistant-id", // Placeholder for actual ID
  },
  {
    id: 3,
    name: "Sarah AI",
    role: "AI Support Agent",
    avatar: "SA",
    skills: ["Customer Support", "FAQ Handling"],
    channels: ["Web Chat", "Email"],
    status: "idle",
  },
  {
    id: 4,
    name: "Morgan",
    role: "Lead Qualification Agent",
    avatar: "MO",
    skills: ["Lead Qualification", "Sales Outreach"],
    channels: ["Voice"],
    status: "active",
    assistantId: "6320989a-e507-46ce-8dd4-7a7ff22ba9c3",
  },
  {
    id: 5,
    name: "Flyn Feedback Agent",
    role: "User Feedback & NPS Agent",
    avatar: "FF",
    skills: ["NPS Scoring", "Testimonial Collection"],
    channels: ["Voice", "Web Chat"],
    status: "active",
    assistantId: "828e507f-7675-4753-94c8-d3dcefdb6ddf",
  },
  {
    id: 6,
    name: "General Purpose HR Agent",
    role: "HR Support Agent",
    avatar: "HR",
    skills: ["PTO", "Payroll", "Onboarding"],
    channels: ["Voice"],
    status: "active",
    assistantId: "24ef44c1-aafb-4355-bbf3-ff2b0768cb64",
  },
  {
    id: 7,
    name: "Freelancer Management Agent",
    role: "Freelancer Onboarding",
    avatar: "FM",
    skills: ["Onboarding", "Freelancer Support"],
    channels: ["Voice"],
    status: "active",
    assistantId: "fb5522f8-5218-4a45-b69d-bb5cdac2a6d5",
  },
  {
    id: 8,
    name: "Church Support Agent",
    role: "Member & Volunteer Onboarding",
    avatar: "CS",
    skills: ["Member Onboarding", "Staff Support"],
    channels: ["Voice"],
    status: "active",
    assistantId: "9b388d24-bf28-423f-a7d2-384dc4a8cb4a",
  },
];

const AIAgents = () => {
  const { t } = useTranslation();
  const { toast } = useToast();

  // Vapi Voice State
  const [callStatus, setCallStatus] = useState<"idle" | "loading" | "active">("idle");
  const [activeAgentId, setActiveAgentId] = useState<number | null>(null);
  const vapiRef = useRef<Vapi | null>(null);

  // WebRTC Voice State
  const webrtc = useWebRTCCall();
  const [webrtcAgentId, setWebrtcAgentId] = useState<number | null>(null);

  // Agent detail/create dialog state
  const [selectedAgent, setSelectedAgent] = useState<typeof agents[0] | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  // Initialize Vapi instances
  useEffect(() => {
    const publicKey = import.meta.env.VITE_VAPI_PUBLIC_KEY;
    if (publicKey) {
      vapiRef.current = new Vapi(publicKey);

      vapiRef.current.on('call-start', () => {
        setCallStatus('active');
        toast({ title: "Call Connected", description: "You are now speaking with the AI." });
      });

      vapiRef.current.on('call-end', () => {
        setCallStatus('idle');
        setActiveAgentId(null);
        toast({ title: "Call Ended", description: "The voice session has ended." });
      });

      vapiRef.current.on('error', (e: unknown) => {
        console.error("Vapi Error:", e);
        setCallStatus('idle');
        setActiveAgentId(null);
        toast({
          variant: "destructive",
          title: "Connection Error",
          description: "Could not connect to voice service. Check API keys.",
        });
      });
    }

    return () => {
      if (vapiRef.current) {
        vapiRef.current.stop();
      }
    };
  }, []);

  const toggleVoiceCall = async (agent: typeof agents[0]) => {
    if (!vapiRef.current) {
      toast({
        variant: "destructive",
        title: "Configuration Missing",
        description: "VAPI_PUBLIC_KEY is not configured.",
      });
      return;
    }

    if (callStatus === "active" || callStatus === "loading") {
      vapiRef.current.stop();
      return;
    }

    try {
      setCallStatus("loading");
      setActiveAgentId(agent.id);
      // Fallback to a blank assistant if no ID is provided
      await vapiRef.current.start(agent.assistantId || undefined);
    } catch (err) {
      console.error(err);
      setCallStatus("idle");
      setActiveAgentId(null);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground">{t("aiAgents.title")}</h1>
            <p className="text-muted-foreground mt-1">
              {t("aiAgents.subtitle")}
            </p>
          </div>
          <Button className="flyn-button-gradient" onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {t("aiAgents.createAgent")}
          </Button>
        </motion.div>

        {/* Agents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent, index) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
            >
              <Card className="flyn-card border-0 overflow-hidden">
                <CardContent className="p-6">
                  {/* Avatar & Status */}
                  <div className="flex flex-col items-center text-center mb-4">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full flyn-gradient-bg flex items-center justify-center text-white text-2xl font-bold">
                        {agent.avatar}
                      </div>
                      <div
                        className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-card ${agent.status === "active" ? "bg-emerald-500" : "bg-muted-foreground"
                          }`}
                      />
                    </div>
                    <h3 className="font-semibold text-lg mt-3">{agent.name}</h3>
                    <p className="text-sm text-muted-foreground">{agent.role}</p>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap justify-center gap-2 mb-4">
                    {agent.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-lg bg-secondary text-xs font-medium text-secondary-foreground"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Channels */}
                  <div className="flex justify-center gap-2 mb-4">
                    {agent.channels.map((channel) => {
                      const Icon = channel === "Voice" ? Phone
                        : channel === "Email" ? Mail
                          : MessageSquare;
                      return (
                        <div
                          key={channel}
                          className="p-2 rounded-lg bg-muted"
                          title={channel}
                        >
                          <Icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                      );
                    })}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 w-full mt-4">
                    <Button variant="secondary" className="flex-1" onClick={() => setSelectedAgent(agent)}>
                      <Sparkles className="h-4 w-4 mr-2" />
                      {t("aiAgents.viewAgent")}
                    </Button>

                    {/* Voice Test Button for agents with Voice channel */}
                    {agent.channels.includes("Voice") && (
                      <Button
                        variant={activeAgentId === agent.id ? "destructive" : "default"}
                        className={`flex-1 ${activeAgentId === agent.id ? '' : 'flyn-button-gradient'}`}
                        onClick={() => toggleVoiceCall(agent)}
                        disabled={callStatus === 'loading' && activeAgentId !== agent.id}
                      >
                        {activeAgentId === agent.id ? (
                          <>
                            {callStatus === 'loading' ? (
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <PhoneOff className="h-4 w-4 mr-2" />
                            )}
                            {callStatus === 'loading' ? 'Connecting...' : 'End Call'}
                          </>
                        ) : (
                          <>
                            <Mic className="h-4 w-4 mr-2" />
                            Test Voice
                          </>
                        )}
                      </Button>
                    )}

                    {/* WebRTC Voice Button */}
                    <Button
                      id={`webrtc-btn-${agent.id}`}
                      variant={webrtcAgentId === agent.id ? "destructive" : "outline"}
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        if (webrtcAgentId === agent.id) {
                          webrtc.endCall();
                          setWebrtcAgentId(null);
                        } else {
                          setWebrtcAgentId(agent.id);
                          webrtc.startCall().catch(() => setWebrtcAgentId(null));
                        }
                      }}
                      disabled={
                        (webrtcAgentId !== null && webrtcAgentId !== agent.id) ||
                        webrtc.status === 'connecting'
                      }
                    >
                      {webrtcAgentId === agent.id ? (
                        <>
                          {webrtc.status === 'connecting' ? (
                            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          ) : webrtc.status === 'processing' ? (
                            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          ) : (
                            <PhoneOff className="h-4 w-4 mr-1" />
                          )}
                          {webrtc.status === 'connecting'
                            ? 'Connecting...'
                            : webrtc.status === 'processing'
                              ? 'Processing...'
                              : webrtc.status === 'recording'
                                ? '🔴 Listening...'
                                : 'End WebRTC'}
                        </>
                      ) : (
                        <>
                          <Radio className="h-4 w-4 mr-1" />
                          WebRTC
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {/* Add New Agent Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Card className="border-2 border-dashed border-muted-foreground/30 h-full min-h-[300px] cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setShowCreateDialog(true)}>
              <CardContent className="h-full flex flex-col items-center justify-center p-6">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <Plus className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="font-medium text-muted-foreground">{t("aiAgents.createNewAgent")}</p>
                <p className="text-sm text-muted-foreground/60 text-center mt-1">
                  {t("aiAgents.createNewAgentDesc")}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Agent Detail Dialog */}
        <Dialog open={!!selectedAgent} onOpenChange={(open) => !open && setSelectedAgent(null)}>
          <DialogContent className="max-w-md">
            {selectedAgent && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full flyn-gradient-bg flex items-center justify-center text-white font-bold">
                      {selectedAgent.avatar}
                    </div>
                    <div>
                      <div>{selectedAgent.name}</div>
                      <p className="text-sm font-normal text-muted-foreground">{selectedAgent.role}</p>
                    </div>
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedAgent.skills.map((s) => (
                        <span key={s} className="px-2.5 py-1 rounded-lg bg-secondary text-xs font-medium">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-2">Channels</h4>
                    <div className="flex gap-2">
                      {selectedAgent.channels.map((c) => (
                        <span key={c} className="px-2.5 py-1 rounded-lg bg-primary/10 text-xs font-medium text-primary">{c}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-2">Status</h4>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${selectedAgent.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted text-muted-foreground'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${selectedAgent.status === 'active' ? 'bg-emerald-500' : 'bg-muted-foreground'}`} />
                      {selectedAgent.status === 'active' ? 'Active' : 'Idle'}
                    </span>
                  </div>
                  {selectedAgent.assistantId && selectedAgent.assistantId !== 'mock-vapi-assistant-id' && (
                    <div>
                      <h4 className="text-sm font-medium mb-1">Assistant ID</h4>
                      <code className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">{selectedAgent.assistantId}</code>
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Create Agent Dialog */}
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Agent</DialogTitle>
              <DialogDescription>Configure a new AI agent with custom skills, channels, and personality.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <p className="text-sm text-muted-foreground">Agent creation is being connected to the backend. You can currently test existing agents using the Voice and WebRTC buttons on each agent card.</p>
              <Button variant="secondary" className="w-full" onClick={() => setShowCreateDialog(false)}>Got it</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
};

export default AIAgents;
