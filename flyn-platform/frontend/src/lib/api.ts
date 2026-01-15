const envBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const API_BASE_URL = envBaseUrl?.trim()
  ? envBaseUrl.trim().replace(/\/$/, '')
  : import.meta.env.DEV
    ? 'http://localhost:3000/api'
    : '/api';
