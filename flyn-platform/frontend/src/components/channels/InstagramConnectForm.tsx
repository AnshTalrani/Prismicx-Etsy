import { useState } from 'react';
import { ChannelConfig } from './channel.types';

interface InstagramFormProps {
  onSubmit: (config: ChannelConfig) => void;
  onTest: (config: ChannelConfig) => Promise<boolean>;
  isLoading: boolean;
}

export function InstagramConnectForm({ onSubmit, onTest, isLoading }: InstagramFormProps) {
  const [formData, setFormData] = useState({
    name: 'Instagram Account',
    instagramAccountId: '',
    pageId: '',
    pageAccessToken: '',
    appId: '',
    appSecret: '',
    verifyToken: '',
  });
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: formData.name,
      credentials: {
        accessToken: formData.pageAccessToken,
        appSecret: formData.appSecret || undefined,
        verifyToken: formData.verifyToken || undefined,
      },
    });
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    
    const success = await onTest({
      name: formData.name,
      credentials: {
        accessToken: formData.pageAccessToken,
      },
    });
    
    setTestResult({
      success,
      message: success ? 'Instagram connection is valid!' : 'Failed to verify Instagram connection.',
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
          placeholder="Instagram Account"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Instagram Account ID <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.instagramAccountId}
          onChange={(e) => setFormData({ ...formData, instagramAccountId: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="12345678901234567"
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          Business Account ID (18 digits) from your Instagram Business Account
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Connected Facebook Page ID <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.pageId}
          onChange={(e) => setFormData({ ...formData, pageId: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="123456789012345"
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          The Facebook Page connected to this Instagram account
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Page Access Token <span className="text-red-500">*</span>
        </label>
        <input
          type="password"
          value={formData.pageAccessToken}
          onChange={(e) => setFormData({ ...formData, pageAccessToken: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="EAAB..."
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          Token with instagram_basic and instagram_manage_messages permissions
        </p>
      </div>

      <div className="border-t pt-4">
        <h4 className="font-medium text-gray-900 mb-3">App Configuration (Optional)</h4>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">App ID</label>
          <input
            type="text"
            value={formData.appId}
            onChange={(e) => setFormData({ ...formData, appId: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="1234567890"
          />
        </div>

        <div className="mt-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">App Secret</label>
          <input
            type="password"
            value={formData.appSecret}
            onChange={(e) => setFormData({ ...formData, appSecret: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="From Meta App Dashboard"
          />
        </div>

        <div className="mt-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Webhook Verify Token</label>
          <input
            type="text"
            value={formData.verifyToken}
            onChange={(e) => setFormData({ ...formData, verifyToken: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Custom secret token for webhook verification"
          />
        </div>
      </div>

      <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-3 rounded-lg text-sm text-purple-800">
        <p className="font-medium mb-1">Requirements:</p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>Instagram Business or Creator Account</li>
          <li>Connected to a Facebook Page</li>
          <li>Meta Business App with Instagram Basic Display API</li>
          <li>Permissions: instagram_basic, instagram_manage_messages</li>
        </ul>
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
          disabled={isTesting || !formData.pageAccessToken}
          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          {isTesting ? 'Testing...' : 'Test Connection'}
        </button>
        <button
          type="submit"
          disabled={isLoading || !formData.instagramAccountId || !formData.pageAccessToken}
          className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50"
        >
          {isLoading ? 'Connecting...' : 'Connect Instagram'}
        </button>
      </div>
    </form>
  );
}
