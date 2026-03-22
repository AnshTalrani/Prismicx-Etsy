import { Injectable, BadRequestException, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type { AxiosError } from 'axios';

@Injectable()
export class ChatwootService {
  private readonly logger = new Logger(ChatwootService.name);
  private readonly chatwootBaseUrl: string;
  private readonly chatwootApiUrl: string;
  private readonly chatwootAccountId: string;
  private readonly chatwootApiToken: string;
  private readonly masterApiToken: string;
  private readonly requestTimeoutMs: number;

  constructor(private readonly httpService: HttpService) {
    this.chatwootBaseUrl = process.env.CHATWOOT_BASE_URL || 'http://chatwoot:3000';
    this.chatwootApiUrl = `${this.chatwootBaseUrl}/api/v1`;
    this.chatwootAccountId = process.env.CHATWOOT_ACCOUNT_ID || '1'; // Default account ID
    this.chatwootApiToken = process.env.CHATWOOT_API_TOKEN || '';
    this.masterApiToken = process.env.CHATWOOT_MASTER_API_TOKEN_SM || process.env.CHATWOOT_MASTER_API_TOKEN || '';
    this.requestTimeoutMs = Number(process.env.CHATWOOT_REQUEST_TIMEOUT_MS || 10000);
    this.logger.debug(`ChatwootService initialized with baseUrl: ${this.chatwootBaseUrl}, accountId: ${this.chatwootAccountId}, hasMasterToken: ${!!this.masterApiToken}`);
  }

  private normalizeApiBaseUrl(baseUrl: string): string {
    const trimmed = baseUrl.replace(/\/+$/, '');
    if (trimmed.endsWith('/api/v1')) return trimmed;
    // If a tenant stored the origin only (e.g. http://host), ensure we target the API base.
    return `${trimmed}/api/v1`;
  }

  private buildUrl(path: string, cfg?: { baseUrl?: string; accountId?: string }) {
    const baseUrl = cfg?.baseUrl
      ? this.normalizeApiBaseUrl(cfg.baseUrl)
      : this.chatwootApiUrl;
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

  private toHttpException(err: unknown): HttpException {
    const ax = err as AxiosError;
    const status = ax?.response?.status;
    const data = ax?.response?.data;
    const message = ax?.message;

    if (typeof status === 'number') {
      if (data !== undefined) {
        return new HttpException(data as any, status);
      }
      return new HttpException({ message: message || 'Chatwoot request failed' }, status);
    }

    return new HttpException({ message: message || 'Chatwoot request failed' }, HttpStatus.BAD_GATEWAY);
  }

  async proxyGet(path: string, cfg?: { baseUrl?: string; accountId?: string; apiToken?: string }) {
    const url = this.buildUrl(path, cfg);
    try {
      const headers = this.buildHeaders(cfg);
      const response = await firstValueFrom(
        this.httpService.get(url, { headers, timeout: this.requestTimeoutMs }),
      );
      return response.data;
    } catch (err) {
      const ax = err as AxiosError;
      this.logger.warn(
        `Chatwoot GET failed (${url}): code=${(ax as any)?.code || 'unknown'} status=${ax?.response?.status || 'n/a'} message=${ax?.message || err}`,
      );
      throw this.toHttpException(err);
    }
  }

  async proxyPost(path: string, data: any, cfg?: { baseUrl?: string; accountId?: string; apiToken?: string }) {
    const url = this.buildUrl(path, cfg);
    try {
      const headers = this.buildHeaders(cfg);
      const response = await firstValueFrom(
        this.httpService.post(url, data, { headers, timeout: this.requestTimeoutMs }),
      );
      return response.data;
    } catch (err) {
      const ax = err as AxiosError;
      this.logger.warn(
        `Chatwoot POST failed (${url}): code=${(ax as any)?.code || 'unknown'} status=${ax?.response?.status || 'n/a'} message=${ax?.message || err}`,
      );
      throw this.toHttpException(err);
    }
  }

  async proxyPatch(path: string, data: any, cfg?: { baseUrl?: string; accountId?: string; apiToken?: string }) {
    const url = this.buildUrl(path, cfg);
    try {
      const headers = this.buildHeaders(cfg);
      const response = await firstValueFrom(
        this.httpService.patch(url, data, { headers, timeout: this.requestTimeoutMs }),
      );
      return response.data;
    } catch (err) {
      const ax = err as AxiosError;
      this.logger.warn(
        `Chatwoot PATCH failed (${url}): code=${(ax as any)?.code || 'unknown'} status=${ax?.response?.status || 'n/a'} message=${ax?.message || err}`,
      );
      throw this.toHttpException(err);
    }
  }

  async proxyDelete(path: string, cfg?: { baseUrl?: string; accountId?: string; apiToken?: string }) {
    const url = this.buildUrl(path, cfg);
    try {
      const headers = this.buildHeaders(cfg);
      const response = await firstValueFrom(
        this.httpService.delete(url, { headers, timeout: this.requestTimeoutMs }),
      );
      return response.data;
    } catch (err) {
      const ax = err as AxiosError;
      this.logger.warn(
        `Chatwoot DELETE failed (${url}): code=${(ax as any)?.code || 'unknown'} status=${ax?.response?.status || 'n/a'} message=${ax?.message || err}`,
      );
      throw this.toHttpException(err);
    }
  }

  async createAccount(name: string): Promise<{ accountId: string; apiToken: string }> {
    this.logger.log(`Creating Chatwoot account for: ${name}`);
    if (!this.masterApiToken) {
      this.logger.error('CHATWOOT_MASTER_API_TOKEN is missing');
      throw new BadRequestException('Chatwoot master API token not configured');
    }

    // 1. Create the account
    const accountUrl = this.buildPlatformUrl('platform/api/v1/accounts');
    this.logger.debug(`POST ${accountUrl} with Master Token`);
    
    try {
      const accountResponse = await firstValueFrom(
        this.httpService.post(
          accountUrl, 
          { name }, 
          {
            headers: {
              'Content-Type': 'application/json',
              // Chatwoot Platform API expects the token under `api_access_token`.
              api_access_token: this.masterApiToken,
            },
          }
        )
      );
      const account = accountResponse.data;
      const accountId = account.id;
      this.logger.log(`Account created: ${accountId}`);

      // 2. Create an admin user via Platform API
      const usersUrl = this.buildPlatformUrl('platform/api/v1/users');
      const userPayload = {
        name: 'Account Admin',
        email: `admin-${accountId}@${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.local`,
        password: `Pass${Math.random().toString(36).slice(-8)}!`,
        custom_attributes: { created_by: 'flow-hub-backend' }
      };
      this.logger.debug(`POST ${usersUrl} for admin user`);
      const userResponse = await firstValueFrom(
        this.httpService.post(
          usersUrl, 
          userPayload, 
          {
            headers: {
              'Content-Type': 'application/json',
              api_access_token: this.masterApiToken,
            },
          }
        )
      );
      const adminUser = userResponse.data;
      
      // 3. Attach user to account as administrator
      const accountUsersUrl = this.buildPlatformUrl(`platform/api/v1/accounts/${accountId}/account_users`);
      this.logger.debug(`POST ${accountUsersUrl} to link user ${adminUser.id}`);
      await firstValueFrom(
        this.httpService.post(
          accountUsersUrl, 
          { user_id: adminUser.id, role: 'administrator' }, 
          {
            headers: {
              'Content-Type': 'application/json',
              api_access_token: this.masterApiToken,
            },
          }
        )
      );

      return {
        accountId: accountId.toString(),
        apiToken: adminUser.access_token,
      };
    } catch (err: any) {
      this.logger.error(`createAccount failed: ${err.message}`, err.response?.data);
      throw err;
    }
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
        type: 'api',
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
