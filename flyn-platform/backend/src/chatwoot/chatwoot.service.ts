import { Injectable, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ChatwootService {
  private readonly chatwootBaseUrl: string;
  private readonly chatwootApiUrl: string;
  private readonly chatwootAccountId: string;
  private readonly chatwootApiToken: string;
  private readonly masterApiToken: string;

  constructor(private readonly httpService: HttpService) {
    this.chatwootBaseUrl = process.env.CHATWOOT_BASE_URL || 'http://chatwoot:3000';
    this.chatwootApiUrl = `${this.chatwootBaseUrl}/api/v1`;
    this.chatwootAccountId = process.env.CHATWOOT_ACCOUNT_ID || '1'; // Default account ID
    this.chatwootApiToken = process.env.CHATWOOT_API_TOKEN || '';
    this.masterApiToken = process.env.CHATWOOT_MASTER_API_TOKEN || '';
  }

  private buildUrl(path: string, cfg?: { baseUrl?: string; accountId?: string }) {
    const baseUrl = cfg?.baseUrl || this.chatwootApiUrl;
    const accountId = cfg?.accountId || this.chatwootAccountId;
    return `${baseUrl}/accounts/${accountId}/${path}`;
  }

  private buildPlatformUrl(path: string, cfg?: { baseUrl?: string }) {
    const baseUrl = cfg?.baseUrl || this.chatwootBaseUrl;
    return `${baseUrl}/${path}`;
  }

  private buildHeaders(cfg?: { apiToken?: string }) {
    const token = cfg?.apiToken || this.chatwootApiToken;
    if (!token) {
      throw new BadRequestException('Chatwoot API token not configured for this request');
    }
    return {
      'Content-Type': 'application/json; charset=utf-8',
      api_access_token: token,
    };
  }
  async proxyGet(path: string, cfg?: { baseUrl?: string; accountId?: string; apiToken?: string }) {
    const url = this.buildUrl(path, cfg);
    const headers = this.buildHeaders(cfg);
    const response = await firstValueFrom(this.httpService.get(url, { headers }));
    return response.data;
  }

  async proxyPost(path: string, data: any, cfg?: { baseUrl?: string; accountId?: string; apiToken?: string }) {
    const url = this.buildUrl(path, cfg);
    const headers = this.buildHeaders(cfg);
    const response = await firstValueFrom(this.httpService.post(url, data, { headers }));
    return response.data;
  }

  async createAccount(name: string): Promise<{ accountId: string; apiToken: string }> {
    if (!this.masterApiToken) {
      throw new BadRequestException('Chatwoot master API token not configured');
    }

    // 1. Create the account
    const accountUrl = this.buildPlatformUrl('platform/api/v1/accounts');
    const account = await firstValueFrom(this.httpService.post(accountUrl, { name }, { headers: this.buildHeaders({ apiToken: this.masterApiToken }) })).then(r => r.data);
    const accountId = account.id;

    // 2. Create an admin user for the new account
    const usersUrl = this.buildPlatformUrl(`platform/api/v1/accounts/${accountId}/users`);
    const adminUser = await firstValueFrom(this.httpService.post(usersUrl, {
      name: 'Account Admin',
      email: `admin-${accountId}@${name.toLowerCase().replace(/\s+/g, '-')}.local`,
      role: 'administrator',
    }, { headers: this.buildHeaders({ apiToken: this.masterApiToken }) })).then(r => r.data);

    // 3. Create a personal access token for the new admin user
    const tokensUrl = this.buildPlatformUrl(`platform/api/v1/accounts/${accountId}/users/${adminUser.id}/access_tokens`);
    const tokenData = await firstValueFrom(this.httpService.post(tokensUrl, {}, { headers: this.buildHeaders({ apiToken: this.masterApiToken }) })).then(r => r.data);

    return {
      accountId: accountId.toString(),
      apiToken: tokenData.token,
    };
  }

  async createApiInbox(
    accountId: string,
    apiToken: string,
    name: string,
    baseUrl?: string,
  ): Promise<{ inboxId: string }> {
    const payload = {
      name,
      channel: {
        type: 'Channel::Api',
      },
    };
    const data = await this.proxyPost(
      'inboxes',
      payload,
      { accountId, apiToken, baseUrl: baseUrl ? `${baseUrl}/api/v1` : undefined }
    );
    return { inboxId: (data?.id ?? data?.inbox?.id ?? '').toString() };
  }
}
