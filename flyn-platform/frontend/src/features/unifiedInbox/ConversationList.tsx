import { cn } from "@/lib/utils";
import type { Conversation } from "@/types/inbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatusBadge } from "./StatusBadge";

interface ConversationListProps {
  conversations: Conversation[];
  selectedConversation: string | null;
  onSelectConversation: (conversationId: string) => void;
}

function getStatusFromConversation(status: string): "active" | "pending" | "closed" {
  if (status === "open") return "active";
  if (status === "pending" || status === "snoozed") return "pending";
  return "closed";
}

export function ConversationList({
  conversations,
  selectedConversation,
  onSelectConversation,
}: ConversationListProps) {
  return (
    <div className="space-y-1">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">
        Conversations
      </h3>
      {conversations.map((conversation) => (
        <button
          key={conversation.id}
          onClick={() => onSelectConversation(conversation.id)}
          className={cn(
            "w-full flex items-start gap-3 px-3 py-3 rounded-lg transition-all duration-200",
            "hover:bg-accent/50",
            selectedConversation === conversation.id
              ? "bg-accent"
              : "bg-transparent"
          )}
        >
          <Avatar className="w-10 h-10 flex-shrink-0">
            <AvatarImage src={conversation.contact.avatar} alt={conversation.contact.name} />
            <AvatarFallback className="bg-primary/10 text-primary font-medium">
              {conversation.contact.name.split(" ").map((n) => n[0]).join("")}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-sm truncate">
                {conversation.contact.name}
              </span>
              <StatusBadge status={getStatusFromConversation(conversation.status)} />
            </div>
            <p className="text-sm text-muted-foreground truncate mt-0.5">
              {conversation.lastMessage?.content || "No messages yet"}
            </p>
          </div>
          {conversation.unreadCount > 0 && (
            <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center bg-primary text-primary-foreground text-xs font-bold rounded-full">
              {conversation.unreadCount}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
