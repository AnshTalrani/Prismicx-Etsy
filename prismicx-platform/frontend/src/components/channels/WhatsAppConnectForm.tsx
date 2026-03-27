import { useState } from 'react';
import { ChannelConfig } from './channel.types';

interface WhatsAppFormProps {
  onSubmit: (config: ChannelConfig) => void;
  onTest: (config: ChannelConfig) => Promise<boolean>;
  isLoading: boolean;
}

export function WhatsAppConnectForm({ onSubmit, onTest, isLoading }: WhatsAppFormProps) {
  const [formData, setFormData] = useState({
    name: 'WhatsApp Business',
    accessToken: '',
    phoneNumberId: '',
    wabaId: '',
    appSecret: '',
  });
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: formData.name,
      credentials: {
        accessToken: formData.accessToken,
        phoneNumberId: formData.phoneNumberId,
        wabaId: formData.wabaId,
        appSecret: formData.appSecret || undefined,
      },
    });
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    
    const success = await onTest({
      name: formData.name,
      credentials: {
        accessToken: formData.accessToken,
        phoneNumberId: formData.phoneNumberId,
        wabaId: formData.wabaId,
      },
    });
    
    setTestResult({
      success,
      message: success ? 'Connection successful!' : 'Connection failed. Check your credentials.',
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
          placeholder="WhatsApp Business"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Access Token <span className="text-red-500">*</span>
        </label>
        <input
          type="password"
          value={formData.accessToken}
          onChange={(e) => setFormData({ ...formData, accessToken: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="EAAXXXXXXXXX..."
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          From Meta Business Settings {'>'} System Users {'>'} Access Tokens
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Phone Number ID <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.phoneNumberId}
          onChange={(e) => setFormData({ ...formData, phoneNumberId: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="123456789012345"
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          From Meta Business Settings {'>'} WhatsApp {'>'} API Setup
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          WABA ID (WhatsApp Business Account ID) <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.wabaId}
          onChange={(e) => setFormData({ ...formData, wabaId: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="123456789012345"
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          From Meta Business Manager {'>'} Business Settings
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          App Secret (Optional - for webhook verification)
        </label>
        <input
          type="password"
          value={formData.appSecret}
          onChange={(e) => setFormData({ ...formData, appSecret: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="From Meta App Dashboard"
        />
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
          disabled={isTesting || !formData.accessToken || !formData.phoneNumberId || !formData.wabaId}
          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isTesting ? 'Testing...' : 'Test Connection'}
        </button>
        <button
          type="submit"
          disabled={isLoading || !formData.accessToken || !formData.phoneNumberId || !formData.wabaId}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Connecting...' : 'Connect WhatsApp'}
        </button>
      </div>
    </form>
  );
}
