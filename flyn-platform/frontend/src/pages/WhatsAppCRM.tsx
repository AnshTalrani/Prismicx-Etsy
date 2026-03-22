import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  MessageCircle, Search, Plus, Phone, Mail, User,
  Clock, CheckCheck, Send, ArrowLeft, MoreVertical,
  RefreshCw,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface WAContact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount?: number;
  status?: "online" | "offline" | "away";
  avatar?: string;
}

interface WAMessage {
  id: string;
  content: string;
  direction: "inbound" | "outbound";
  createdAt: string;
  status?: "sent" | "delivered" | "read";
}

const DEMO_CONTACTS: WAContact[] = [
  {
    id: "1",
    name: "Ahmed Al-Rashid",
    phone: "+971501234567",
    email: "ahmed@example.com",
    lastMessage: "Can you send me the proposal again?",
    lastMessageAt: new Date(Date.now() - 5 * 60000).toISOString(),
    unreadCount: 2,
    status: "online",
  },
  {
    id: "2",
    name: "Sarah Johnson",
    phone: "+447911123456",
    email: "sarah@example.com",
    lastMessage: "Thanks! I'll review and get back to you.",
    lastMessageAt: new Date(Date.now() - 30 * 60000).toISOString(),
    unreadCount: 0,
    status: "away",
  },
  {
    id: "3",
    name: "Marco Rossi",
    phone: "+393331234567",
    email: "marco@example.com",
    lastMessage: "Perfect, see you tomorrow at 3pm.",
    lastMessageAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    unreadCount: 0,
    status: "offline",
  },
  {
    id: "4",
    name: "Priya Sharma",
    phone: "+919876543210",
    email: "priya@example.com",
    lastMessage: "Invoice received, processing payment now.",
    lastMessageAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    unreadCount: 1,
    status: "online",
  },
];

const DEMO_MESSAGES: Record<string, WAMessage[]> = {
  "1": [
    { id: "m1", content: "Hello, I need more information about your services.", direction: "inbound", createdAt: new Date(Date.now() - 20 * 60000).toISOString() },
    { id: "m2", content: "Of course! I'll send over our service brochure shortly.", direction: "outbound", createdAt: new Date(Date.now() - 18 * 60000).toISOString(), status: "read" },
    { id: "m3", content: "Can you send me the proposal again?", direction: "inbound", createdAt: new Date(Date.now() - 5 * 60000).toISOString() },
  ],
  "2": [
    { id: "m4", content: "Hi Sarah, sending over the updated contract.", direction: "outbound", createdAt: new Date(Date.now() - 45 * 60000).toISOString(), status: "delivered" },
    { id: "m5", content: "Thanks! I'll review and get back to you.", direction: "inbound", createdAt: new Date(Date.now() - 30 * 60000).toISOString() },
  ],
  "3": [
    { id: "m6", content: "Confirming our meeting for tomorrow at 3pm.", direction: "outbound", createdAt: new Date(Date.now() - 3 * 3600000).toISOString(), status: "read" },
    { id: "m7", content: "Perfect, see you tomorrow at 3pm.", direction: "inbound", createdAt: new Date(Date.now() - 2 * 3600000).toISOString() },
  ],
  "4": [
    { id: "m8", content: "Invoice #INV-2024-045 has been sent to your email.", direction: "outbound", createdAt: new Date(Date.now() - 6 * 3600000).toISOString(), status: "read" },
    { id: "m9", content: "Invoice received, processing payment now.", direction: "inbound", createdAt: new Date(Date.now() - 5 * 3600000).toISOString() },
  ],
};

const formatTime = (iso: string) => {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  return d.toLocaleDateString();
};

const avatarInitials = (name: string) =>
  name.split(" ").map((p) => p[0]).join("").toUpperCase().slice(0, 2);

const statusDot = (status?: WAContact["status"]) => {
  const cls =
    status === "online" ? "bg-emerald-500" :
    status === "away" ? "bg-amber-500" : "bg-slate-500";
  return <span className={`w-2.5 h-2.5 rounded-full ${cls} inline-block`} />;
};

const WhatsAppCRM = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [contacts, setContacts] = useState<WAContact[]>(DEMO_CONTACTS);
  const [selectedContact, setSelectedContact] = useState<WAContact | null>(null);
  const [messages, setMessages] = useState<WAMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);

  const tenantId = (user as any)?.tenantId || "";

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery)
  );

  useEffect(() => {
    if (selectedContact) {
      setMessages(DEMO_MESSAGES[selectedContact.id] || []);
      // Mark unread as read
      setContacts((prev) =>
        prev.map((c) =>
          c.id === selectedContact.id ? { ...c, unreadCount: 0 } : c
        )
      );
    }
  }, [selectedContact?.id]);

  const sendMessage = useCallback(async () => {
    if (!replyText.trim() || !selectedContact) return;
    setSending(true);
    const optimistic: WAMessage = {
      id: `opt-${Date.now()}`,
      content: replyText.trim(),
      direction: "outbound",
      createdAt: new Date().toISOString(),
      status: "sent",
    };
    setMessages((prev) => [...prev, optimistic]);
    setContacts((prev) =>
      prev.map((c) =>
        c.id === selectedContact.id
          ? { ...c, lastMessage: replyText.trim(), lastMessageAt: new Date().toISOString() }
          : c
      )
    );
    setReplyText("");

    try {
      await fetch(`${API_BASE_URL}/channels/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-tenant-id": tenantId },
        body: JSON.stringify({
          channelType: "whatsapp",
          recipientId: selectedContact.phone,
          content: optimistic.content,
        }),
      });
    } catch {
      // optimistic already shown; silent fail
    } finally {
      setSending(false);
    }
  }, [replyText, selectedContact, tenantId]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-64px)] overflow-hidden">
        {/* Left panel — contact list */}
        <div className="w-80 flex-shrink-0 border-r border-border/50 flex flex-col bg-background">
          {/* Header */}
          <div className="p-4 border-b border-border/50">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-green-500/10">
                  <MessageCircle className="w-5 h-5 text-green-500" />
                </div>
                <h2 className="font-semibold text-foreground">WhatsApp CRM</h2>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => {
                    setLoading(true);
                    setTimeout(() => setLoading(false), 800);
                  }}
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="Search contacts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-8 text-sm"
              />
            </div>
          </div>

          {/* Contact list */}
          <div className="flex-1 overflow-y-auto">
            {filteredContacts.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground text-sm">
                No contacts found
              </div>
            ) : (
              filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  onClick={() => setSelectedContact(contact)}
                  className={`flex items-center gap-3 p-3.5 cursor-pointer transition-colors border-b border-border/30 ${
                    selectedContact?.id === contact.id
                      ? "bg-primary/10 border-l-2 border-l-primary"
                      : "hover:bg-muted/50"
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-sm font-semibold">
                      {avatarInitials(contact.name)}
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5">
                      {statusDot(contact.status)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-sm font-medium text-foreground truncate">
                        {contact.name}
                      </span>
                      <span className="text-[10px] text-muted-foreground flex-shrink-0 ml-2">
                        {contact.lastMessageAt ? formatTime(contact.lastMessageAt) : ""}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground truncate">
                        {contact.lastMessage || contact.phone}
                      </p>
                      {(contact.unreadCount ?? 0) > 0 && (
                        <Badge className="h-4 min-w-4 px-1 text-[10px] bg-green-500 hover:bg-green-500 flex-shrink-0 ml-1">
                          {contact.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right panel — conversation */}
        {selectedContact ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Conversation header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-border/50 bg-background flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-sm font-semibold">
                  {avatarInitials(selectedContact.name)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground text-sm">
                      {selectedContact.name}
                    </span>
                    {statusDot(selectedContact.status)}
                  </div>
                  <p className="text-xs text-muted-foreground">{selectedContact.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {selectedContact.phone && (
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Phone className="w-4 h-4" />
                  </Button>
                )}
                {selectedContact.email && (
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Mail className="w-4 h-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => navigate(`/dashboard/crm`)}
                >
                  <User className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/10">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.direction === "outbound" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[72%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                      msg.direction === "outbound"
                        ? "bg-green-500 text-white rounded-tr-sm"
                        : "bg-card border border-border/50 text-foreground rounded-tl-sm"
                    }`}
                  >
                    <p className="leading-relaxed">{msg.content}</p>
                    <div
                      className={`flex items-center justify-end gap-1 mt-1 ${
                        msg.direction === "outbound" ? "text-green-100" : "text-muted-foreground"
                      }`}
                    >
                      <span className="text-[10px]">
                        {formatTime(msg.createdAt)}
                      </span>
                      {msg.direction === "outbound" && msg.status === "read" && (
                        <CheckCheck className="w-3 h-3" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Reply box */}
            <div className="p-4 border-t border-border/50 bg-background flex-shrink-0">
              <div className="flex items-end gap-2">
                <Input
                  placeholder="Type a message..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="flex-1 resize-none"
                  disabled={sending}
                />
                <Button
                  onClick={sendMessage}
                  disabled={!replyText.trim() || sending}
                  className="bg-green-500 hover:bg-green-600 text-white h-10 w-10 p-0 flex-shrink-0"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1.5">
                Press Enter to send · Shift+Enter for new line
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-muted/10">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">WhatsApp CRM</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Select a contact to view the conversation and send messages directly via WhatsApp.
              </p>
            </div>
          </div>
        )}

        {/* Right sidebar — contact details (when selected) */}
        {selectedContact && (
          <div className="w-64 flex-shrink-0 border-l border-border/50 bg-background overflow-y-auto">
            <div className="p-4 border-b border-border/50">
              <h3 className="text-sm font-semibold text-foreground mb-3">Contact Details</h3>
              <div className="flex flex-col items-center text-center mb-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-lg font-bold mb-2">
                  {avatarInitials(selectedContact.name)}
                </div>
                <p className="font-medium text-foreground text-sm">{selectedContact.name}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  {statusDot(selectedContact.status)}
                  <span className="text-xs text-muted-foreground capitalize">
                    {selectedContact.status ?? "unknown"}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 text-sm">
                  <Phone className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                  <span className="text-foreground truncate">{selectedContact.phone}</span>
                </div>
                {selectedContact.email && (
                  <div className="flex items-center gap-2.5 text-sm">
                    <Mail className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                    <span className="text-foreground truncate">{selectedContact.email}</span>
                  </div>
                )}
                {selectedContact.lastMessageAt && (
                  <div className="flex items-center gap-2.5 text-sm">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                    <span className="text-muted-foreground text-xs">
                      Last seen {formatTime(selectedContact.lastMessageAt)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4">
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => navigate("/dashboard/crm")}
              >
                <User className="w-3.5 h-3.5 mr-1.5" />
                View in CRM
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default WhatsAppCRM;
