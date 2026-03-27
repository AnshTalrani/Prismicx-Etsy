import { useState } from 'react';
import { ChannelConnection, ChannelType } from './channel.types';

interface ChannelListProps {
  channels: ChannelConnection[];
  onDisconnect: (channelId: string) => Promise<void>;
  isLoading: boolean;
}

const CHANNEL_ICONS: Partial<Record<ChannelType, string>> = {
  [ChannelType.WHATSAPP]: '📱',
  [ChannelType.TELEGRAM]: '✈️',
  [ChannelType.SLACK]: '💬',
  [ChannelType.SLACK_CONNECT]: '🤝',
  [ChannelType.EMAIL]: '📧',
  [ChannelType.FACEBOOK]: '📘',
  [ChannelType.INSTAGRAM]: '📷',
  [ChannelType.SMS]: '💬',
  [ChannelType.MMS]: '🖼️',
  [ChannelType.VOICE]: '📞',
  [ChannelType.WEBCHAT]: '🌐',
  [ChannelType.TEAMS]: '👥',
  [ChannelType.APPLE_BUSINESS_CHAT]: '🍎',
  [ChannelType.GOOGLE_BUSINESS_MESSAGES]: '🔎',
  [ChannelType.TWITTER]: '🐦',
  [ChannelType.TIKTOK]: '🎵',
  [ChannelType.LINKEDIN]: '💼',
};

const channelTypeNames: Partial<Record<ChannelType, string>> = {
  [ChannelType.WHATSAPP]: 'WhatsApp Business API',
  [ChannelType.TELEGRAM]: 'Telegram',
  [ChannelType.SLACK]: 'Slack',
  [ChannelType.SLACK_CONNECT]: 'Slack Connect',
  [ChannelType.EMAIL]: 'Email',
  [ChannelType.FACEBOOK]: 'Facebook Messenger',
  [ChannelType.INSTAGRAM]: 'Instagram Direct Messages',
  [ChannelType.SMS]: 'SMS',
  [ChannelType.MMS]: 'MMS',
  [ChannelType.VOICE]: 'Voice Calls',
  [ChannelType.WEBCHAT]: 'Web Chat / Live Chat Widget',
  [ChannelType.TEAMS]: 'Microsoft Teams',
  [ChannelType.APPLE_BUSINESS_CHAT]: 'Apple Business Chat',
  [ChannelType.GOOGLE_BUSINESS_MESSAGES]: 'Google Business Messages',
  [ChannelType.TWITTER]: 'Twitter / X Direct Messages',
  [ChannelType.TIKTOK]: 'TikTok Direct Messages',
  [ChannelType.LINKEDIN]: 'LinkedIn Messaging',
};

const CHANNEL_COLORS: Partial<Record<ChannelType, string>> = {
  [ChannelType.WHATSAPP]: 'bg-green-100 text-green-800',
  [ChannelType.TELEGRAM]: 'bg-blue-100 text-blue-800',
  [ChannelType.SLACK]: 'bg-purple-100 text-purple-800',
  [ChannelType.SLACK_CONNECT]: 'bg-purple-100 text-purple-800',
  [ChannelType.EMAIL]: 'bg-gray-100 text-gray-800',
  [ChannelType.FACEBOOK]: 'bg-blue-600 text-white',
  [ChannelType.INSTAGRAM]: 'bg-pink-100 text-pink-800',
  [ChannelType.SMS]: 'bg-yellow-100 text-yellow-800',
  [ChannelType.MMS]: 'bg-yellow-100 text-yellow-800',
  [ChannelType.VOICE]: 'bg-orange-100 text-orange-800',
  [ChannelType.WEBCHAT]: 'bg-slate-100 text-slate-800',
  [ChannelType.TEAMS]: 'bg-indigo-100 text-indigo-800',
  [ChannelType.APPLE_BUSINESS_CHAT]: 'bg-slate-100 text-slate-800',
  [ChannelType.GOOGLE_BUSINESS_MESSAGES]: 'bg-slate-100 text-slate-800',
  [ChannelType.TWITTER]: 'bg-sky-100 text-sky-800',
  [ChannelType.TIKTOK]: 'bg-zinc-100 text-zinc-800',
  [ChannelType.LINKEDIN]: 'bg-blue-100 text-blue-800',
};

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-500',
  inactive: 'bg-yellow-500',
  disconnected: 'bg-gray-400',
  error: 'bg-red-500',
};

export function ChannelList({ channels, onDisconnect, isLoading }: ChannelListProps) {
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);

  const handleDisconnect = async (channelId: string) => {
    if (!confirm('Are you sure you want to disconnect this channel?')) return;
    
    setDisconnectingId(channelId);
    try {
      await onDisconnect(channelId);
    } finally {
      setDisconnectingId(null);
    }
  };

  if (channels.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <div className="text-4xl mb-4">📭</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No channels connected</h3>
        <p className="text-gray-500 max-w-sm mx-auto">
          Connect your messaging platforms to start receiving and sending messages from your unified inbox.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {channels.map((channel) => (
        <div
          key={channel.id}
          className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${CHANNEL_COLORS[channel.type] || 'bg-gray-100 text-gray-800'}`}>
                {CHANNEL_ICONS[channel.type] || '💬'}
              </div>
              
              <div>
                <div className="flex items-center space-x-2">
                  <p className="text-sm text-gray-500">{channelTypeNames[channel.type] || channel.type}</p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    channel.status === 'active' ? 'bg-green-100 text-green-800' :
                    channel.status === 'error' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }}`}>
                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${STATUS_COLORS[channel.status]}`}></span>
                    {channel.status.charAt(0).toUpperCase() + channel.status.slice(1)}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">
                  Connected on {new Date(channel.createdAt).toLocaleDateString()}
                </p>
                {channel.chatwootInboxId && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    Inbox ID: {channel.chatwootInboxId}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => handleDisconnect(channel.id)}
                disabled={isLoading || disconnectingId === channel.id}
                className="px-3 py-1.5 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
              >
                {disconnectingId === channel.id ? 'Disconnecting...' : 'Disconnect'}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
