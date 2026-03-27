import { ChannelType, ChannelConfig, ChannelConnection, ConnectChannelResponse } from '../components/channels/channel.types';
import { API_BASE_URL } from '../lib/api';

export class ChannelService {
  private static getHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
    };
  }

  static async listChannels(tenantId: string): Promise<ChannelConnection[]> {
    const response = await fetch(`${API_BASE_URL}/channels/list?tenantId=${tenantId}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch channels');
    }

    const data = await response.json();
    return data.channels || [];
  }

  static async connectChannel(
    tenantId: string,
    channelType: ChannelType,
    config: ChannelConfig,
  ): Promise<ConnectChannelResponse> {
    const response = await fetch(`${API_BASE_URL}/channels/connect`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        tenantId,
        channelType,
        config,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.message || 'Failed to connect channel',
      };
    }

    return data;
  }

  static async disconnectChannel(tenantId: string, channelId: string): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/channels/${channelId}?tenantId=${tenantId}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    return response.ok;
  }

  static async testConnection(
    channelType: ChannelType,
    config: ChannelConfig,
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    const response = await fetch(`${API_BASE_URL}/channels/test`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        channelType,
        config,
      }),
    });

    return await response.json();
  }
}
