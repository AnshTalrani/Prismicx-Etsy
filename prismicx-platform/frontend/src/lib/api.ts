const envBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const API_BASE_URL = envBaseUrl?.trim()
  ? envBaseUrl.trim().replace(/\/$/, '')
  : 'https://pjpmzvu7wn.us-east-1.awsapprunner.com/api';

console.log('[API Lib] Using API_BASE_URL:', API_BASE_URL);
