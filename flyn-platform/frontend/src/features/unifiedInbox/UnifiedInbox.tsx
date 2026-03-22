import { useState, useEffect } from "react";
import type { Channel, Conversation, QuickReply } from "@/types/inbox";
import { chatwootService } from "@/services/chatwoot";
import { ChannelList } from "./ChannelList";
import { ConversationList } from "./ConversationList";
import { ChatThread } from "./ChatThread";
import { CustomerInfoPanel } from "./CustomerInfoPanel";
import { cn } from "@/lib/utils";
import { MessageSquare, Users } from "lucide-react";

export function UnifiedInbox() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [quickReplies, setQuickReplies] = useState<QuickReply[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoadError(null);
        const [channelsData, conversationsData, quickRepliesData] = await Promise.all([
          chatwootService.getChannels(),
          chatwootService.getConversations(),
          chatwootService.getQuickReplies(),
        ]);
        setChannels(channelsData);
        setConversations(conversationsData);
        setQuickReplies(quickRepliesData);

        if (conversationsData.length > 0) {
          setSelectedConversationId(conversationsData[0].id);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load inbox';
        setLoadError(msg);
        setChannels([]);
        setConversations([]);
        setQuickReplies([]);
      }
    };
    loadData();
  }, []);

  const selectedConversation = conversations.find((c) => c.id === selectedConversationId);

  const filteredConversations = selectedChannel
    ? conversations.filter((c) => {
        const channel = channels.find((ch) => ch.id === selectedChannel);
        if (!channel) return false;
        // For Chatwoot-sourced channels (id = 'cw-{inboxId}'), match by inbox ID
        if (channel.id.startsWith('cw-')) {
          const inboxId = channel.id.replace('cw-', '');
          return c.inboxId === inboxId;
        }
        // For Firestore-stored channels, match by channel type
        return c.channel === channel.type;
      })
    : conversations;

  const handleSendMessage = async (content: string) => {
    if (selectedConversationId) {
      try {
        const newMessage = await chatwootService.sendMessage(selectedConversationId, content);
        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === selectedConversationId
              ? {
                  ...conv,
                  messages: [...conv.messages, newMessage],
                  lastMessage: newMessage,
                }
              : conv
          )
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to send message';
        setLoadError(msg);
      }
    }
  };

  const handleSelectConversation = (conversationId: string) => {
    setSelectedConversationId(conversationId);
    setShowMobileChat(true);

    // Immediately clear the unread badge for the selected conversation
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
      )
    );

    // Fetch the full message history for this conversation
    chatwootService.getConversationMessages(conversationId).then((messages) => {
      if (messages.length > 0) {
        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === conversationId
              ? { ...conv, messages, lastMessage: messages[messages.length - 1] }
              : conv
          )
        );
      }
    }).catch((err) => {
      console.error('Failed to load messages for conversation', conversationId, err);
    });
  };

  const handleBack = () => {
    setShowMobileChat(false);
  };

  return (
    <div className="flex h-full bg-background p-4 gap-4">
      {/* Left Sidebar - Channels & Conversations */}
      <div
        className={cn(
          "w-full lg:w-80 flex-shrink-0 flex flex-col bg-card rounded-xl border shadow-sm overflow-hidden",
          showMobileChat && "hidden lg:flex"
        )}
      >
        {/* Header */}
        <div className="px-4 py-4 border-b">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold">Chat Inbox</h1>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 space-y-6 inbox-scrollbar">
          <ChannelList
            channels={channels}
            selectedChannel={selectedChannel}
            onSelectChannel={setSelectedChannel}
          />
          <ConversationList
            conversations={filteredConversations}
            selectedConversation={selectedConversationId}
            onSelectConversation={handleSelectConversation}
          />
        </div>
      </div>

      {/* Center - Chat Thread */}
      <div
        className={cn(
          "flex-1 min-w-0",
          !showMobileChat && "hidden lg:block"
        )}
      >
        {selectedConversation ? (
          <ChatThread
            conversation={selectedConversation}
            quickReplies={quickReplies}
            onSendMessage={handleSendMessage}
            onBack={handleBack}
          />
        ) : (
          <div className="h-full flex items-center justify-center bg-card rounded-xl border shadow-sm">
            <div className="text-center text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-lg font-medium">{loadError ? 'Inbox unavailable' : 'Select a conversation'}</p>
              <p className="text-sm">{loadError || 'Choose a conversation from the list to start chatting'}</p>
            </div>
          </div>
        )}
      </div>

      {/* Right Sidebar - Customer Info */}
      <div className="hidden xl:block w-72 flex-shrink-0">
        {selectedConversation ? (
          <CustomerInfoPanel
            contact={selectedConversation.contact}
            onCallAgent={() => console.log("Calling agent...")}
          />
        ) : (
          <div className="h-full flex items-center justify-center bg-card rounded-xl border shadow-sm">
            <p className="text-muted-foreground text-sm">No customer selected</p>
          </div>
        )}
      </div>
    </div>
  );
}
