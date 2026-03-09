import { useState, useRef, useEffect, type ComponentProps } from "react";
import { Send, ChevronLeft, Check, CheckCheck, AlertCircle, Mail, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Conversation, Message, QuickReply } from "@/types/inbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "./StatusBadge";

interface ChatThreadProps {
  conversation: Conversation;
  quickReplies: QuickReply[];
  onSendMessage: (content: string) => void;
  onBack?: () => void;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function MessageStatusIcon({ status }: { status?: Message["status"] }) {
  if (!status) return null;
  if (status === "read") return <CheckCheck className="w-3.5 h-3.5 text-primary" />;
  if (status === "delivered") return <CheckCheck className="w-3.5 h-3.5 text-muted-foreground" />;
  if (status === "sent") return <Check className="w-3.5 h-3.5 text-muted-foreground" />;
  if (status === "failed") return <AlertCircle className="w-3.5 h-3.5 text-destructive" />;
  return null;
}

function MessageBubble({ message, contact }: { message: Message; contact?: { name: string; avatar?: string } }) {
  const isOutgoing = message.messageType === "outgoing";
  const isEmail = Boolean(message.emailSubject || message.emailHtml || message.emailText);
  const isVoice = Boolean(message.audioUrl || message.transcript);

  const emailBody = message.emailText || (message.emailHtml ? stripHtml(message.emailHtml) : "");
  const voiceTranscript = message.transcript || "";

  return (
    <div
      className={cn(
        "flex gap-2 mb-4 animate-slide-up",
        isOutgoing ? "justify-end" : "justify-start"
      )}
    >
      {!isOutgoing && contact && (
        <Avatar className="w-8 h-8 flex-shrink-0">
          <AvatarImage src={contact.avatar} alt={contact.name} />
          <AvatarFallback className="bg-muted text-xs">
            {contact.name.split(" ").map((n) => n[0]).join("")}
          </AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          "max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed",
          isOutgoing
            ? "bg-message-outgoing text-primary-foreground rounded-br-md"
            : "bg-message-incoming text-foreground rounded-bl-md"
        )}
      >
        {isEmail ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Mail className={cn("w-4 h-4", isOutgoing ? "text-primary-foreground/80" : "text-muted-foreground")} />
              <div className={cn("font-semibold", isOutgoing ? "text-primary-foreground" : "text-foreground")}>
                {message.emailSubject || "(no subject)"}
              </div>
            </div>
            <div className={cn("whitespace-pre-wrap break-words", isOutgoing ? "text-primary-foreground/90" : "text-foreground")}>
              {emailBody || message.content}
            </div>
          </div>
        ) : isVoice ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Volume2 className={cn("w-4 h-4", isOutgoing ? "text-primary-foreground/80" : "text-muted-foreground")} />
              <div className={cn("font-semibold", isOutgoing ? "text-primary-foreground" : "text-foreground")}>
                Voice
              </div>
            </div>
            {message.audioUrl && (
              <audio controls preload="none" className="w-full">
                <source src={message.audioUrl} />
              </audio>
            )}
            {(voiceTranscript || message.content) && (
              <div className={cn("whitespace-pre-wrap break-words", isOutgoing ? "text-primary-foreground/90" : "text-foreground")}>
                {voiceTranscript || message.content}
              </div>
            )}
          </div>
        ) : (
          message.content
        )}
      </div>
      <span className={cn(
        "self-end text-[10px] text-muted-foreground whitespace-nowrap flex items-center gap-1",
        isOutgoing && "justify-end"
      )}>
        <span>{formatTime(message.createdAt)}</span>
        {isOutgoing && <MessageStatusIcon status={message.status} />}
      </span>
    </div>
  );
}

export function ChatThread({ conversation, quickReplies, onSendMessage, onBack }: ChatThreadProps) {
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation.messages]);

  const handleSend = () => {
    if (inputValue.trim()) {
      onSendMessage(inputValue.trim());
      setInputValue("");
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickReply = (text: string) => {
    onSendMessage(text);
  };

  const statusForBadge: ComponentProps<typeof StatusBadge>['status'] =
    conversation.status === 'open'
      ? 'active'
      : conversation.status === 'pending' || conversation.status === 'resolved' || conversation.status === 'snoozed'
        ? conversation.status
        : 'active';

  return (
    <div className="flex flex-col h-full bg-card rounded-xl border shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b bg-card">
        {onBack && (
          <Button variant="ghost" size="icon" onClick={onBack} className="lg:hidden">
            <ChevronLeft className="w-5 h-5" />
          </Button>
        )}
        <div className="flex-1">
          <h2 className="text-lg font-semibold">Active Chat</h2>
        </div>
      </div>

      {/* Contact Info Bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b">
        <Avatar className="w-10 h-10">
          <AvatarImage src={conversation.contact.avatar} alt={conversation.contact.name} />
          <AvatarFallback className="bg-primary/10 text-primary font-medium">
            {conversation.contact.name.split(" ").map((n) => n[0]).join("")}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h3 className="font-semibold text-sm">{conversation.contact.name}</h3>
          <StatusBadge status={statusForBadge} />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 inbox-scrollbar">
        {conversation.messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            contact={message.messageType === "incoming" ? conversation.contact : undefined}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Replies */}
      {quickReplies.length > 0 && (
        <div className="px-4 pb-2 flex gap-2 flex-wrap">
          {quickReplies.map((reply) => (
            <button
              key={reply.id}
              onClick={() => handleQuickReply(reply.text)}
              className="px-4 py-2 text-sm border border-border rounded-full hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              {reply.text}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t">
        <div className="flex items-center gap-2 bg-muted rounded-xl px-4 py-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className="w-8 h-8 rounded-full"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
