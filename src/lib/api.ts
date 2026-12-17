import type { ApiValidationDetail } from './types';

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

const TOKEN_KEY = 'futsal_token';

export class ApiRequestError extends Error {
  status: number;
  details?: ApiValidationDetail[];

  constructor(
    message: string,
    status: number,
    details?: ApiValidationDetail[]
  ) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.details = details;
  }
}

export const getToken = () => {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token: string) => {
  window.localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = () => {
  window.localStorage.removeItem(TOKEN_KEY);
};

type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  skipAuth?: boolean;
};

export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { body, skipAuth, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  const token = skipAuth ? null : getToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: { message?: string; details?: ApiValidationDetail[] };
  };

  if (!response.ok) {
    throw new ApiRequestError(
      payload.error?.message || 'Something went wrong. Please try again.',
      response.status,
      payload.error?.details
    );
  }

  return payload as T;
}

export const apiPost = <T>(path: string, body: unknown) =>
  apiFetch<T>(path, { method: 'POST', body });

export const apiPatch = <T>(path: string, body?: unknown) =>
  apiFetch<T>(path, { method: 'PATCH', body });
