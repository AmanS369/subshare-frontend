import axios, { AxiosError } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
const CSRF_COOKIE_NAME = 'subshare_csrf';
const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

// Cross-origin deployments (e.g., frontend and backend on different Vercel subdomains)
// cannot read the backend's subshare_csrf cookie via document.cookie, so we also cache
// the CSRF token returned by /auth/login, /auth/signup, /auth/me, and /auth/csrf.
let inMemoryCsrfToken: string | null = null;

export function setInMemoryCsrfToken(token: string | null | undefined): void {
  if (token) {
    inMemoryCsrfToken = token;
  }
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (MUTATING_METHODS.has(method)) {
    let csrfToken = getCookie(CSRF_COOKIE_NAME) || inMemoryCsrfToken;
    if (!csrfToken && !config.url?.includes('/auth/login') && !config.url?.includes('/auth/signup')) {
      try {
        const res = await axios.get<{ data?: { csrfToken?: string } }>(`${API_BASE_URL}/auth/csrf`, {
          withCredentials: true,
        });
        csrfToken = res.data?.data?.csrfToken ?? null;
        if (csrfToken) inMemoryCsrfToken = csrfToken;
      } catch {
        // Proceed without token; backend will reject if session cookie requires CSRF
      }
    }
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
  }
  return config;
});

api.interceptors.response.use((response) => {
  const data = response.data as { data?: { csrfToken?: string }; meta?: { csrfToken?: string } } | undefined;
  const token = data?.data?.csrfToken || data?.meta?.csrfToken;
  if (token) {
    inMemoryCsrfToken = token;
  }
  return response;
});

export function extractApiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<{ error?: { message?: string }; message?: string }>;
    return (
      axiosErr.response?.data?.error?.message ||
      axiosErr.response?.data?.message ||
      axiosErr.message ||
      'Something went wrong'
    );
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'An unexpected error occurred';
}
