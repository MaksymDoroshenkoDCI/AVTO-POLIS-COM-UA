const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/$/, '');

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function getErrorMessage(data: unknown, status: number): string {
  if (data && typeof data === 'object' && 'message' in data) {
    const message = (data as { message?: unknown }).message;
    if (typeof message === 'string') return message;
    if (Array.isArray(message) && message.every((item) => typeof item === 'string')) {
      return message.join(', ');
    }
  }

  return `Запит не виконано (HTTP ${status}).`;
}

export function getAdminAccessToken(): string | null {
  return typeof window === 'undefined' ? null : window.sessionStorage.getItem('access_token');
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  accessToken?: string,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const responseText = await response.text();
  let data: unknown;

  if (responseText) {
    try {
      data = JSON.parse(responseText) as unknown;
    } catch {
      if (response.ok) {
        throw new ApiRequestError('Сервер повернув некоректну відповідь.', response.status);
      }
      data = responseText;
    }
  }

  if (!response.ok) {
    throw new ApiRequestError(getErrorMessage(data, response.status), response.status);
  }

  return data as T;
}
