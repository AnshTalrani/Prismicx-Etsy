import { useState } from 'react';
import { ChannelType, ChannelConfig } from './channel.types';
import { WhatsAppConnectForm } from './WhatsAppConnectForm';
import { TelegramConnectForm } from './TelegramConnectForm';
import { SlackConnectForm } from './SlackConnectForm';
import { EmailConnectForm } from './EmailConnectForm';
import { FacebookConnectForm } from './FacebookConnectForm';
import { InstagramConnectForm } from './InstagramConnectForm';
import { GenericConnectForm } from './GenericConnectForm';

interface ChannelConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (type: ChannelType, config: ChannelConfig) => Promise<void>;
  onTest: (type: ChannelType, config: ChannelConfig) => Promise<boolean>;
  tenantId: string;
}

const CHANNEL_OPTIONS = [
  {
    type: ChannelType.WHATSAPP,
    name: 'WhatsApp Business',
    description: 'Connect via Meta Cloud API',
    icon: '📱',
    color: 'bg-green-500',
  },
  {
    type: ChannelType.SMS,
    name: 'SMS',
    description: 'Connect SMS channel',
    icon: '💬',
    color: 'bg-yellow-500',
  },
  {
    type: ChannelType.MMS,
    name: 'MMS',
    description: 'Connect MMS channel',
    icon: '🖼️',
    color: 'bg-yellow-600',
  },
  {
    type: ChannelType.VOICE,
    name: 'Voice Calls',
    description: 'Inbound & outbound voice (PSTN / VoIP)',
    icon: '📞',
    color: 'bg-orange-500',
  },
  {
    type: ChannelType.TELEGRAM,
    name: 'Telegram',
    description: 'Connect via Bot API',
    icon: '✈️',
    color: 'bg-blue-500',
  },
  {
    type: ChannelType.SLACK,
    name: 'Slack',
    description: 'Connect workspace channels',
    icon: '💬',
    color: 'bg-purple-500',
  },
  {
    type: ChannelType.SLACK_CONNECT,
    name: 'Slack Connect',
    description: 'External shared channels',
    icon: '🤝',
    color: 'bg-purple-600',
  },
  {
    type: ChannelType.EMAIL,
    name: 'Email',
    description: 'Connect email inbox (IMAP/SMTP)',
    icon: '📧',
    color: 'bg-gray-600',
  },
  {
    type: ChannelType.FACEBOOK,
    name: 'Facebook Messenger',
    description: 'Connect Facebook page',
    icon: '📘',
    color: 'bg-blue-600',
  },
  {
    type: ChannelType.INSTAGRAM,
    name: 'Instagram',
    description: 'Connect Instagram account',
    icon: '📷',
    color: 'bg-pink-500',
  },
  {
    type: ChannelType.WEBCHAT,
    name: 'Web Chat / Live Chat Widget',
    description: 'Website chat widget',
    icon: '🌐',
    color: 'bg-slate-600',
  },
  {
    type: ChannelType.TEAMS,
    name: 'Microsoft Teams',
    description: 'External messaging',
    icon: '👥',
    color: 'bg-indigo-600',
  },
  {
    type: ChannelType.APPLE_BUSINESS_CHAT,
    name: 'Apple Business Chat',
    description: 'Customer messaging',
    icon: '🍎',
    color: 'bg-zinc-800',
  },
  {
    type: ChannelType.GOOGLE_BUSINESS_MESSAGES,
    name: 'Google Business Messages',
    description: 'Business messaging',
    icon: '🔎',
    color: 'bg-slate-700',
  },
  {
    type: ChannelType.TWITTER,
    name: 'Twitter / X Direct Messages',
    description: 'DMs',
    icon: '🐦',
    color: 'bg-sky-500',
  },
  {
    type: ChannelType.TIKTOK,
    name: 'TikTok Direct Messages',
    description: 'DMs',
    icon: '🎵',
    color: 'bg-zinc-900',
  },
  {
    type: ChannelType.LINKEDIN,
    name: 'LinkedIn Messaging',
    description: 'Sales contexts',
    icon: '💼',
    color: 'bg-blue-700',
  },
];

export function ChannelConnectModal({
  isOpen,
  onClose,
  onConnect,
  onTest,
  tenantId,
}: ChannelConnectModalProps) {
  const [selectedChannel, setSelectedChannel] = useState<ChannelType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConnect = async (config: ChannelConfig) => {
    if (!selectedChannel) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      await onConnect(selectedChannel, config);
      setSelectedChannel(null);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : undefined;
      setError(msg || 'Failed to connect channel');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTest = async (config: ChannelConfig): Promise<boolean> => {
    if (!selectedChannel) return false;
    return await onTest(selectedChannel, config);
  };

  const handleClose = () => {
    setSelectedChannel(null);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" data-lenis-prevent>
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" onClick={handleClose}>
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen"></span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  {selectedChannel ? 'Configure Channel' : 'Connect a Channel'}
                </h3>
                
                {!selectedChannel && (
                  <p className="text-sm text-gray-500 mt-2">
                    Choose a messaging platform to connect to your unified inbox
                  </p>
                )}

                {error && (
                  <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                {!selectedChannel ? (
                  <div className="mt-4 space-y-3">
                    {CHANNEL_OPTIONS.map((channel) => (
                      <button
                        key={channel.type}
                        onClick={() => setSelectedChannel(channel.type)}
                        className="w-full flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all text-left"
                      >
                        <div className={`${channel.color} w-12 h-12 rounded-lg flex items-center justify-center text-white text-2xl mr-4`}>
                          {channel.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{channel.name}</h4>
                          <p className="text-sm text-gray-500">{channel.description}</p>
                        </div>
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4">
                    <button
                      onClick={() => setSelectedChannel(null)}
                      className="text-sm text-blue-600 hover:text-blue-800 flex items-center mb-4"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Back to channels
                    </button>

                    {selectedChannel === ChannelType.WHATSAPP && (
                      <WhatsAppConnectForm
                        onSubmit={handleConnect}
                        onTest={handleTest}
                        isLoading={isLoading}
                      />
                    )}
                    {selectedChannel === ChannelType.TELEGRAM && (
                      <TelegramConnectForm
                        onSubmit={handleConnect}
                        onTest={handleTest}
                        isLoading={isLoading}
                      />
                    )}
                    {selectedChannel === ChannelType.SLACK && (
                      <SlackConnectForm
                        onSubmit={handleConnect}
                        onTest={handleTest}
                        isLoading={isLoading}
                      />
                    )}
                    {selectedChannel === ChannelType.EMAIL && (
                      <EmailConnectForm
                        onSubmit={handleConnect}
                        onTest={handleTest}
                        isLoading={isLoading}
                        tenantId={tenantId}
                      />
                    )}
                    {selectedChannel === ChannelType.FACEBOOK && (
                      <FacebookConnectForm
                        onSubmit={handleConnect}
                        onTest={handleTest}
                        isLoading={isLoading}
                      />
                    )}
                    {selectedChannel === ChannelType.INSTAGRAM && (
                      <InstagramConnectForm
                        onSubmit={handleConnect}
                        onTest={handleTest}
                        isLoading={isLoading}
                      />
                    )}
                    {selectedChannel !== null &&
                      ![
                        ChannelType.WHATSAPP,
                        ChannelType.TELEGRAM,
                        ChannelType.SLACK,
                        ChannelType.EMAIL,
                        ChannelType.FACEBOOK,
                        ChannelType.INSTAGRAM,
                      ].includes(selectedChannel) && (
                        <GenericConnectForm
                          defaultName={`${selectedChannel} Inbox`}
                          onSubmit={handleConnect}
                          onTest={handleTest}
                          isLoading={isLoading}
                        />
                      )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            {!selectedChannel && (
              <button
                type="button"
                onClick={handleClose}
                className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
