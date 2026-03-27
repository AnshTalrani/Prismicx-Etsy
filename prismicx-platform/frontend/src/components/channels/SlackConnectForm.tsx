import { useState } from 'react';
import { ChannelConfig } from './channel.types';

interface SlackFormProps {
  onSubmit: (config: ChannelConfig) => void;
  onTest: (config: ChannelConfig) => Promise<boolean>;
  isLoading: boolean;
}

export function SlackConnectForm({ onSubmit, onTest, isLoading }: SlackFormProps) {
  const [formData, setFormData] = useState({
    name: 'Slack Workspace',
    botToken: '',
    signingSecret: '',
  });
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: formData.name,
      credentials: {
        slackBotToken: formData.botToken,
        signingSecret: formData.signingSecret || undefined,
      },
    });
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    
    const success = await onTest({
      name: formData.name,
      credentials: {
        slackBotToken: formData.botToken,
      },
    });
    
    setTestResult({
      success,
      message: success ? 'Bot token is valid!' : 'Invalid bot token.',
    });
    setIsTesting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Channel Name
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Slack Workspace"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Bot Token <span className="text-red-500">*</span>
        </label>
        <input
          type="password"
          value={formData.botToken}
          onChange={(e) => setFormData({ ...formData, botToken: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="xoxb-1234567890123-1234567890123-XXXXXXXXXXXXXXXXXXXXXXXX"
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          From Slack App Settings {'>'} OAuth & Permissions {'>'} Bot User OAuth Token
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Signing Secret (Optional - for webhook verification)
        </label>
        <input
          type="password"
          value={formData.signingSecret}
          onChange={(e) => setFormData({ ...formData, signingSecret: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="From Slack App Settings {'>'} Basic Information"
        />
      </div>

      <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800">
        <p className="font-medium mb-1">Setup Instructions:</p>
        <ol className="list-decimal list-inside space-y-1 text-xs">
          <li>Go to api.slack.com/apps and create a new app</li>
          <li>Enable Event Subscriptions and subscribe to message events</li>
          <li>Install the app to your workspace</li>
          <li>Copy the Bot User OAuth Token</li>
        </ol>
      </div>

      {testResult && (
        <div
          className={`p-3 rounded-lg text-sm ${
            testResult.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {testResult.message}
        </div>
      )}

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={handleTest}
          disabled={isTesting || !formData.botToken}
          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          {isTesting ? 'Testing...' : 'Test Token'}
        </button>
        <button
          type="submit"
          disabled={isLoading || !formData.botToken}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Connecting...' : 'Connect Slack'}
        </button>
      </div>
    </form>
  );
}
