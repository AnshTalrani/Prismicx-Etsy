import { cn } from "@/lib/utils";
import type { Channel, ChannelType } from "@/types/inbox";
import { ChannelIcon } from "./ChannelIcon";
import { StatusBadge } from "./StatusBadge";

interface ChannelListProps {
  channels: Channel[];
  selectedChannel: string | null;
  onSelectChannel: (channelId: string | null) => void;
}

const channelNames: Record<ChannelType, string> = {
  whatsapp: "WhatsApp",
  email: "Email",
  facebook: "Facebook",
  sms: "SMS",
  web: "Website Chat",
};

export function ChannelList({ channels, selectedChannel, onSelectChannel }: ChannelListProps) {
  return (
    <div className="space-y-1">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">
        Channels
      </h3>
      {channels.map((channel) => (
        <button
          key={channel.id}
          onClick={() => onSelectChannel(selectedChannel === channel.id ? null : channel.id)}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
            "hover:bg-accent/50",
            selectedChannel === channel.id
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-foreground"
          )}
        >
          <div
            className={cn(
              "flex items-center justify-center w-8 h-8 rounded-lg",
              selectedChannel === channel.id
                ? "bg-primary-foreground/20"
                : "bg-muted"
            )}
          >
            <ChannelIcon
              type={channel.type}
              className={selectedChannel === channel.id ? "text-primary-foreground" : undefined}
              size={18}
            />
          </div>
          <span className="font-medium flex-1 text-left">
            {channelNames[channel.type]}
          </span>
          {channel.status !== "active" && (
            <StatusBadge status={channel.status} />
          )}
        </button>
      ))}
    </div>
  );
}
