import { MessageCircle, Mail, Facebook, MessageSquare, Globe } from "lucide-react";
import type { ChannelType } from "@/types/inbox";
import { cn } from "@/lib/utils";

interface ChannelIconProps {
  type: ChannelType;
  className?: string;
  size?: number;
}

const channelConfig: Record<ChannelType, { icon: React.ElementType; colorClass: string }> = {
  whatsapp: { icon: MessageCircle, colorClass: "text-channel-whatsapp" },
  email: { icon: Mail, colorClass: "text-channel-email" },
  facebook: { icon: Facebook, colorClass: "text-channel-facebook" },
  sms: { icon: MessageSquare, colorClass: "text-channel-sms" },
  web: { icon: Globe, colorClass: "text-channel-web" },
};

export function ChannelIcon({ type, className, size = 18 }: ChannelIconProps) {
  const config = channelConfig[type] || channelConfig.web;
  const IconComponent = config.icon;

  return (
    <IconComponent
      size={size}
      className={cn(config.colorClass, className)}
    />
  );
}
