import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  withCredentials: true, // send the httpOnly refresh cookie
  // The backend runs on Render's free tier and spins down after idle
  // periods — a cold start can take 30-60s to respond. Allow a whole cold
  // start in one attempt so login and the first page load don't fail while
  // the server is waking up.
  timeout: 60_000,
});

const API_ORIGIN = (api.defaults.baseURL ?? '/api').replace(/\/api\/?$/, '');

/**
 * Fire-and-forget ping so a sleeping backend starts waking up the moment the
 * page opens, while the app is still rendering — by the time the visitor
 * clicks "Log in" or the college list asks for data, it is usually awake.
 */
export function warmUpBackend(): void {
  try {
    void fetch(`${API_ORIGIN}/health`, { mode: 'cors', credentials: 'omit', cache: 'no-store' }).catch(() => {});
  } catch {
    // Ignore: warming up is only an optimisation.
  }
}

// Requests that are safe to send again when the server never answered (it was
// asleep or restarting). Sign-up and other writes are left out so a retry can
// never create something twice.
const RETRYABLE_POSTS = ['/auth/login', '/auth/google', '/auth/refresh'];
const MAX_WAKE_RETRIES = 2;

function isWakeUpFailure(error: { response?: { status?: number }; code?: string }): boolean {
  const status = error.response?.status;
  if (status === 502 || status === 503 || status === 504) return true;
  // No response at all: timeout or the connection was dropped mid-restart.
  return !error.response && (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK' || error.code === 'ETIMEDOUT');
}

export function canRetryAfterWakeUp(config: { method?: string; url?: string }): boolean {
  const method = (config.method ?? 'get').toLowerCase();
  if (method === 'get' || method === 'head') return true;
  return method === 'post' && RETRYABLE_POSTS.some((p) => (config.url ?? '').endsWith(p));
}

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  try {
    const res = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {}, { withCredentials: true });
    const token = res.data?.data?.accessToken as string | undefined;
    if (token) {
      useAuthStore.getState().setAccessToken(token, res.data.data.user);
      return token;
    }
    return null;
  } catch {
    return null;
  }
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (original && isWakeUpFailure(error) && canRetryAfterWakeUp(original)) {
      original._wakeRetries = (original._wakeRetries ?? 0) + 1;
      if (original._wakeRetries <= MAX_WAKE_RETRIES) {
        await new Promise((r) => setTimeout(r, 3000 * original._wakeRetries));
        return api(original);
      }
    }
    if (original && error.response?.status === 401 && !original._retry) {
      original._retry = true;
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
      const newToken = await refreshPromise;
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }
      useAuthStore.getState().clear();
    }
    return Promise.reject(error);
  },
);

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: { total?: number; page?: number; pageSize?: number };
}

export interface ApiFailure {
  success: false;
  message: string;
  details?: unknown;
}

export function unwrap<T>(promise: Promise<{ data: ApiSuccess<T> }>): Promise<T> {
  return promise.then((res) => res.data.data);
}

export function apiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as ApiFailure | undefined;
    // Validation failures carry the specific reasons ("Password needs an
    // uppercase letter") in details.fieldErrors — show those, not just the
    // generic "Validation failed", so people know what to fix.
    const fieldErrors = (data?.details as { fieldErrors?: Record<string, string[] | undefined> } | undefined)?.fieldErrors;
    const reasons = fieldErrors ? Object.values(fieldErrors).flatMap((v) => v ?? []) : [];
    if (reasons.length > 0) return reasons.join('. ');
    return data?.message ?? 'Something went wrong. Please try again.';
  }
  return 'Something went wrong. Please try again.';
}
