import {
  MessageCircle,
  Mail,
  Facebook,
  MessageSquare,
  Globe,
  Instagram,
  Send,
  Slack,
  Phone,
  Image,
  MessagesSquare,
  Users,
  Apple,
  Bird,
  Video,
  Briefcase,
} from "lucide-react";
import type { ChannelType } from "@/types/inbox";
import { cn } from "@/lib/utils";

interface ChannelIconProps {
  type: ChannelType;
  className?: string;
  size?: number;
}

const channelConfig: Partial<Record<ChannelType, { icon: React.ElementType; colorClass: string }>> = {
  whatsapp: { icon: MessageCircle, colorClass: "text-channel-whatsapp" },
  email: { icon: Mail, colorClass: "text-channel-email" },
  facebook: { icon: Facebook, colorClass: "text-channel-facebook" },
  instagram: { icon: Instagram, colorClass: "text-channel-instagram" },
  telegram: { icon: Send, colorClass: "text-channel-telegram" },
  slack: { icon: Slack, colorClass: "text-channel-slack" },
  slack_connect: { icon: Slack, colorClass: "text-channel-slack" },
  sms: { icon: MessageSquare, colorClass: "text-channel-sms" },
  mms: { icon: Image, colorClass: "text-channel-mms" },
  voice: { icon: Phone, colorClass: "text-channel-voice" },
  web: { icon: Globe, colorClass: "text-channel-web" },
  webchat: { icon: MessagesSquare, colorClass: "text-channel-web" },
  teams: { icon: Users, colorClass: "text-channel-teams" },
  apple_business_chat: { icon: Apple, colorClass: "text-channel-apple" },
  google_business_messages: { icon: MessagesSquare, colorClass: "text-channel-google" },
  twitter: { icon: Bird, colorClass: "text-channel-twitter" },
  tiktok: { icon: Video, colorClass: "text-channel-tiktok" },
  linkedin: { icon: Briefcase, colorClass: "text-channel-linkedin" },
};

export function ChannelIcon({ type, className, size = 18 }: ChannelIconProps) {
  const config = channelConfig[type] || channelConfig.web || { icon: Globe, colorClass: "text-channel-web" };
  const IconComponent = config.icon;

  return (
    <IconComponent
      size={size}
      className={cn(config.colorClass, className)}
    />
  );
}
