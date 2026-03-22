import { useState } from 'react';
import { ChannelConfig } from './channel.types';

interface EmailFormProps {
  onSubmit: (config: ChannelConfig) => void;
  onTest: (config: ChannelConfig) => Promise<boolean>;
  isLoading: boolean;
  tenantId: string;
}

export function EmailConnectForm({ onSubmit, onTest, isLoading, tenantId }: EmailFormProps) {
  const [formData, setFormData] = useState({
    name: 'Email Inbox',
    email: '',
    smtpHost: '',
    smtpPort: 587,
    smtpUsername: '',
    smtpPassword: '',
    imapHost: '',
    imapPort: 993,
    imapUsername: '',
    imapPassword: '',
    useSSL: true,
  });

  // When SMTP username changes, mirror to IMAP username if not set independently
  const handleSmtpUsernameChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      smtpUsername: value,
      imapUsername: prev.imapUsername === prev.smtpUsername ? value : prev.imapUsername,
    }));
  };

  // When SMTP password changes, mirror to IMAP password if not set independently
  const handleSmtpPasswordChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      smtpPassword: value,
      imapPassword: prev.imapPassword === prev.smtpPassword ? value : prev.imapPassword,
    }));
  };

  // Auto-fill IMAP host based on SMTP host
  const handleSmtpHostChange = (value: string) => {
    const imapGuess = value.replace(/^smtp\./, 'imap.');
    setFormData((prev) => ({
      ...prev,
      smtpHost: value,
      imapHost: prev.imapHost === prev.smtpHost.replace(/^smtp\./, 'imap.') || prev.imapHost === '' ? imapGuess : prev.imapHost,
    }));
  };
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const buildConfig = (): ChannelConfig => ({
    name: formData.name,
    credentials: {
      smtpHost: formData.smtpHost,
      smtpPort: formData.smtpPort,
      smtpUsername: formData.smtpUsername,
      smtpPassword: formData.smtpPassword,
      imapHost: formData.imapHost || formData.smtpHost.replace(/^smtp\./, 'imap.'),
      imapPort: formData.imapPort,
      imapUsername: formData.imapUsername || formData.smtpUsername,
      imapPassword: formData.imapPassword || formData.smtpPassword,
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(buildConfig());
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);

    const success = await onTest(buildConfig());
    
    setTestResult({
      success,
      message: success ? 'Email credentials are valid!' : 'Failed to connect to email server.',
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
          placeholder="Email Inbox"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email Address <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="support@yourcompany.com"
          required
        />
      </div>

      <div className="border-t pt-4">
        <h4 className="font-medium text-gray-900 mb-3">SMTP Settings (Outgoing)</h4>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Host</label>
            <input
              type="text"
              value={formData.smtpHost}
              onChange={(e) => handleSmtpHostChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="smtp.gmail.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Port</label>
            <input
              type="number"
              value={formData.smtpPort}
              onChange={(e) => setFormData({ ...formData, smtpPort: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input
              type="text"
              value={formData.smtpUsername}
              onChange={(e) => handleSmtpUsernameChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="support@yourcompany.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password / App Password</label>
            <input
              type="password"
              value={formData.smtpPassword}
              onChange={(e) => handleSmtpPasswordChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
        </div>
      </div>

      <div className="border-t pt-4">
        <h4 className="font-medium text-gray-900 mb-3">IMAP Settings (Incoming)</h4>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">IMAP Host</label>
            <input
              type="text"
              value={formData.imapHost}
              onChange={(e) => setFormData({ ...formData, imapHost: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="imap.gmail.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">IMAP Port</label>
            <input
              type="number"
              value={formData.imapPort}
              onChange={(e) => setFormData({ ...formData, imapPort: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">IMAP Username</label>
            <input
              type="text"
              value={formData.imapUsername}
              onChange={(e) => setFormData({ ...formData, imapUsername: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Same as email address"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">IMAP Password</label>
            <input
              type="password"
              value={formData.imapPassword}
              onChange={(e) => setFormData({ ...formData, imapPassword: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Same as SMTP password"
            />
          </div>
        </div>

        <p className="mt-2 text-xs text-gray-500">
          Leave IMAP fields empty to use the same credentials as SMTP.
        </p>
      </div>

      <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800">
        <p className="font-medium mb-1">Common Settings:</p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>Gmail: smtp.gmail.com:587 / imap.gmail.com:993 (Enable 2FA + App Password)</li>
          <li>Outlook: smtp.office365.com:587 / outlook.office365.com:993</li>
          <li>SendGrid (SMTP only): smtp.sendgrid.net:587</li>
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
          disabled={isTesting || !formData.smtpHost || !formData.smtpUsername}
          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          {isTesting ? 'Testing...' : 'Test Connection'}
        </button>
        <button
          type="submit"
          disabled={isLoading || !formData.smtpHost || !formData.smtpUsername}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Connecting...' : 'Connect Email'}
        </button>
      </div>
    </form>
  );
}
