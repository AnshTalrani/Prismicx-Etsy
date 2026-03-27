import { useState } from 'react';
import { ChannelConfig } from './channel.types';

interface FacebookFormProps {
  onSubmit: (config: ChannelConfig) => void;
  onTest: (config: ChannelConfig) => Promise<boolean>;
  isLoading: boolean;
}

export function FacebookConnectForm({ onSubmit, onTest, isLoading }: FacebookFormProps) {
  const [formData, setFormData] = useState({
    name: 'Facebook Page',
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
      message: success ? 'Page access token is valid!' : 'Invalid page access token.',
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
          placeholder="Facebook Page"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Facebook Page ID <span className="text-red-500">*</span>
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
          Find this in your Facebook Page Settings {'>'} Page Info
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
          From Meta for Developers {'>'} Graph API Explorer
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

      <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800">
        <p className="font-medium mb-1">Setup Instructions:</p>
        <ol className="list-decimal list-inside space-y-1 text-xs">
          <li>Go to developers.facebook.com and create an app</li>
          <li>Add Messenger product to your app</li>
          <li>Connect your Facebook Page</li>
          <li>Generate Page Access Token</li>
          <li>Configure webhook URL in app settings</li>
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
          disabled={isTesting || !formData.pageAccessToken}
          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          {isTesting ? 'Testing...' : 'Test Token'}
        </button>
        <button
          type="submit"
          disabled={isLoading || !formData.pageId || !formData.pageAccessToken}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Connecting...' : 'Connect Facebook'}
        </button>
      </div>
    </form>
  );
}
